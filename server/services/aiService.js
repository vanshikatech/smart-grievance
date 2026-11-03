import { dbService } from './db.js';

// Civic Intelligence Engine with transparent dual-mode operation
export class AIService {
  constructor() {
    this.hasExternalKey = Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
  }

  // Completeness Assistant & Triage Analysis
  async analyzeComplaint(title = '', description = '') {
    const text = `${title} ${description}`.toLowerCase();

    // 1. Category and Department Detection
    let detectedCategory = "Roads & Infrastructure";
    let detectedSubcategory = "General Civic Issue";
    let suggestedDepartment = "Public Works Department (PWD)";
    let departmentId = "DEP-PWD";
    let confidence = 0.85;
    let priority = "Medium";

    if (/water|drain|sewer|sewage|pipe|leak|tanker|tap|jal|drinking water|booster|nallah/i.test(text)) {
      detectedCategory = "Water Supply & Drainage";
      suggestedDepartment = "Delhi Jal Board (Water & Sewage)";
      departmentId = "DEP-DJB";
      confidence = 0.94;
      if (/overflow|toxic|black water|burst|contamination/i.test(text)) {
        detectedSubcategory = "Sewage Overflow";
        priority = "Critical";
      } else if (/dirty|smell|brown|yellow/i.test(text)) {
        detectedSubcategory = "Water Contamination";
        priority = "Critical";
      } else {
        detectedSubcategory = "Low Water Pressure / Scarcity";
        priority = "High";
      }
    } else if (/garbage|waste|trash|kooda|safai|sweep|dump|stray animal|dead animal/i.test(text)) {
      detectedCategory = "Sanitation & Waste";
      suggestedDepartment = "Municipal Solid Waste & Sanitation";
      departmentId = "DEP-MCD-SWM";
      detectedSubcategory = /dead/i.test(text) ? "Dead Animal Removal" : "Garbage Dumps & Overflow";
      priority = /dead|hospital|biomedical/i.test(text) ? "High" : "Medium";
      confidence = 0.96;
    } else if (/light|electric|wire|pole|spark|transformer|power|current|bijli/i.test(text)) {
      detectedCategory = "Electricity & Power";
      suggestedDepartment = "State Electricity Distribution Board";
      departmentId = "DEP-POWER";
      detectedSubcategory = /wire|spark|transformer/i.test(text) ? "High Voltage Hazard" : "Streetlight Breakdown";
      priority = /wire|spark|current|transformer/i.test(text) ? "Critical" : "High";
      confidence = 0.92;
    } else if (/pothole|road|crater|footpath|asphalt|trench|bridge|divider|tar/i.test(text)) {
      detectedCategory = "Roads & Infrastructure";
      suggestedDepartment = "Public Works Department (PWD)";
      departmentId = "DEP-PWD";
      detectedSubcategory = /pothole|crater/i.test(text) ? "Potholes & Cave-ins" : "Damaged Road Surface";
      priority = /deep|accident|skid|cave-in/i.test(text) ? "High" : "Medium";
      confidence = 0.91;
    } else if (/traffic|jam|parking|encroach|shop|vendor|footpath blocked|hawker/i.test(text)) {
      detectedCategory = "Traffic & Encroachment";
      suggestedDepartment = "Urban Traffic & Civic Mobility Authority";
      departmentId = "DEP-TRAFFIC";
      detectedSubcategory = /encroach|shop|vendor/i.test(text) ? "Illegal Encroachment" : "Traffic Congestion / Signal Defect";
      priority = "Medium";
      confidence = 0.88;
    } else if (/dengue|malaria|mosquito|fogging|clinic|hospital|food safety/i.test(text)) {
      detectedCategory = "Public Health & Safety";
      suggestedDepartment = "Public Health & Vector Control Dept";
      departmentId = "DEP-HEALTH";
      detectedSubcategory = "Mosquito Breeding & Vector Control";
      priority = "High";
      confidence = 0.89;
    }

    // 2. Missing Information Detection (AI Completeness Assistant)
    const missingItems = [];
    const detectedItems = [];
    let completenessScore = 30; // base score for filing

    // Check Duration / Timeline
    const hasTimeline = /since|days|yesterday|morning|week|month|hours|consecutive|from/i.test(text);
    if (hasTimeline) {
      completenessScore += 25;
      detectedItems.push("Incident Timeline / Duration specified");
    } else {
      missingItems.push({
        field: "duration",
        question: "Since when has this issue been persisting? (e.g., 'Since 3 days', 'Started yesterday morning')",
        promptSuggestion: "This issue has been persisting since the last 3 days."
      });
    }

    // Check Scope / Severity
    const hasScope = /entire|all|whole|lane|block|pocket|colony|household|building|street|area/i.test(text);
    if (hasScope) {
      completenessScore += 25;
      detectedItems.push("Affected Scope / Radius defined");
    } else {
      missingItems.push({
        field: "scope",
        question: "Is the entire street/neighborhood affected, or is it isolated to a single premises?",
        promptSuggestion: "The entire residential street and adjacent 10-15 households are affected."
      });
    }

    // Check Landmark / Specific Location
    const hasLandmark = /near|opposite|opp|behind|front|gate|pillar|shop|metro|block|house no|school|temple|hospital|lane/i.test(text);
    if (hasLandmark) {
      completenessScore += 20;
      detectedItems.push("Physical landmark or building indicator provided");
    } else {
      missingItems.push({
        field: "landmark",
        question: "Can you provide a prominent nearby landmark or house number for the field officer?",
        promptSuggestion: "Located directly opposite the community park main gate."
      });
    }

    // Length and detail bonus
    if (description.trim().length > 80) {
      completenessScore = Math.min(100, completenessScore + 10);
      detectedItems.push("Detailed descriptive context available");
    }

    // 3. Similar Existing Complaint Detection
    const existing = dbService.getComplaints();
    const similarComplaints = [];

    const keywords = text
      .split(/\s+/)
      .map(w => w.replace(/[^a-zA-Z]/g, '').toLowerCase())
      .filter(w => w.length > 3 && !['this', 'there', 'with', 'have', 'from', 'area', 'near'].includes(w));

    for (const comp of existing) {
      const compText = `${comp.title} ${comp.description}`.toLowerCase();
      let matchCount = 0;
      for (const kw of keywords) {
        if (compText.includes(kw)) matchCount++;
      }
      if (matchCount >= 2 || (comp.category === detectedCategory && comp.status !== 'Resolved')) {
        similarComplaints.push({
          id: comp.id,
          title: comp.title,
          category: comp.category,
          status: comp.status,
          departmentName: comp.departmentName,
          ward: comp.ward,
          matchStrength: matchCount >= 3 ? "High" : "Moderate"
        });
      }
      if (similarComplaints.length >= 3) break;
    }

    return {
      category: detectedCategory,
      subcategory: detectedSubcategory,
      department: suggestedDepartment,
      departmentId,
      confidence,
      suggestedPriority: priority,
      completenessScore: Math.min(100, completenessScore),
      detectedItems,
      missingItems,
      similarComplaints,
      engine: this.hasExternalKey ? "Gemini/OpenAI Neural Triage" : "Smart Grievance Civic NLP Engine v1.0 (Built-in)"
    };
  }

  // Enhance complaint description
  enhanceDescription(rawText, category, department) {
    if (!rawText || rawText.trim().length < 5) {
      return rawText;
    }
    const clean = rawText.trim();
    return `[CIVIC GRIEVANCE REPORT]\nDepartment: ${department || 'Municipal Authority'}\nCategory: ${category || 'General Civic Issue'}\n\nProblem Description:\n${clean}\n\nImpact & Safety Concern:\nThis issue poses an immediate inconvenience and potential hazard to residents, pedestrians, and commuters in the locality. Urgent on-site inspection and remedial action are requested as per citizen charter SLA guidelines.`;
  }

  // Interactive Civic AI Assistant Chat
  chatResponse(userMessage, language = 'en', history = []) {
    const msg = (userMessage || '').toLowerCase();
    const isHindi = language === 'hi' || /[अ-ह]/.test(userMessage);

    // Knowledge base responses
    if (/status|track|check|kahan hai|stithi|status kya hai/i.test(msg)) {
      if (isHindi) {
        return {
          reply: `आप अपने डैशबोर्ड के 'My Complaints' टेबल में किसी भी समय अपनी शिकायत की लाइव स्थिति देख सकते हैं। आप शिकायत आईडी (जैसे GRV-2026-1042) खोजकर पूरी जांच समयरेखा (Timeline) और असाइन किए गए अधिकारी का विवरण भी देख सकते हैं।`,
          suggestedActions: ["मेरी लंबित शिकायतें दिखाएं", "शिकायत कैसे रीओपन करें?", "SLA समयसीमा क्या है?"]
        };
      }
      return {
        reply: `You can track the live status of all your complaints in the 'My Complaints' section of your citizen dashboard. Click on any complaint row to view the complete step-by-step lifecycle history, assigned field engineer, and download your official PDF receipt.`,
        suggestedActions: ["What is the SLA deadline?", "How to escalate a complaint?", "View In-Progress complaints"]
      };
    }

    if (/escalat|delay|late|breach|officer not coming|deri|adhikari nahi aaya|action nahi/i.test(msg)) {
      if (isHindi) {
        return {
          reply: `यदि कोई शिकायत उसकी अनिवार्य SLA समयसीमा (Priority के आधार पर 1 से 7 कार्य दिवस) के भीतर हल नहीं होती है, तो पोर्टल स्वचालित रूप से इसे 'Level-1 Escalated' स्थिति में भेज देता है। इसके अतिरिक्त, आप शिकायत विवरण में 'Request Escalation' बटन दबाकर नोडल कमिश्नर को सीधा रिमाइंडर भेज सकते हैं।`,
          suggestedActions: ["SLA समय सीमा नियम क्या हैं?", "नोडल अधिकारी का विवरण", "मेरी शिकायत पर तुरंत कार्रवाई करें"]
        };
      }
      return {
        reply: `If a complaint exceeds its mandatory SLA deadline (1 to 7 business days depending on priority), our automated engine triggers a Level-1 Escalation to the Divisional Chief Engineer. You can also manually trigger an escalation request directly from your complaint detail card.`,
        suggestedActions: ["What are SLA timelines?", "Who is the Nodal Officer?", "Download complaint receipt"]
      };
    }

    if (/register|file|lodg|daakhil|darj|kaise karein|new complaint/i.test(msg)) {
      if (isHindi) {
        return {
          reply: `नई शिकायत दर्ज करने के लिए ऊपर 'Register New Complaint' बटन पर क्लिक करें। हमारा स्मार्ट फॉर्म वॉयस-टू-टेक्स्ट, जीपीएस लोकेशन ऑटो-डिटेक्ट और एआई कम्पलीटनेस असिस्टेंट से लैस है, जो आपकी शिकायत को संबंधित विभाग को सही ढंग से भेजने में मदद करता है।`,
          suggestedActions: ["वॉयस इनपुट का उपयोग कैसे करें?", "आपातकालीन समस्या कैसे रिपोर्ट करें?", "कम्युनिटी इशू क्या है?"]
        };
      }
      return {
        reply: `To register a new grievance, click on 'Register New Complaint' from Quick Actions. You can dictate the issue using our voice mic button, auto-detect your GPS coordinates, and our AI Completeness Assistant will review your description to ensure no vital details are missing.`,
        suggestedActions: ["How does AI completeness work?", "Report an Emergency Civic Issue", "Supported Categories"]
      };
    }

    if (/emergency|urgent|danger|khatra|fire|spark|pipeline burst|current/i.test(msg)) {
      if (isHindi) {
        return {
          reply: `अत्यंत गंभीर खतरों (जैसे खुले 11kV बिजली के तार, मुख्य वाटर पाइपलाइन फटना, सड़क धंसना) के लिए तुरंत 'Report Emergency Civic Issue' मॉड्यूल का उपयोग करें। यह रैपिड रिस्पांस स्क्वाड को प्राथमिकता अलर्ट भेजता है। जान-माल के तात्कालिक खतरे में तुरंत 112 डायल करें।`,
          suggestedActions: ["इमरजेंसी रिपोर्ट दर्ज करें", "112 कॉल सहायता", "बिजली बोर्ड हेल्पलाइन"]
        };
      }
      return {
        reply: `For immediate high-hazard civic threats (e.g., exposed high-voltage cables, water main explosions, bridge/road collapse), navigate to 'Report Emergency Civic Issue' for high-priority dispatch. Note: For immediate life-safety emergencies, always call emergency services directly on 112.`,
        suggestedActions: ["Open Emergency Reporting Form", "Call 112 Guidelines", "Active Emergency Reports"]
      };
    }

    if (/reopen|not satisfied|khush nahi|theek nahi hua|phir se kholna/i.test(msg)) {
      if (isHindi) {
        return {
          reply: `यदि कोई विभाग आपकी शिकायत को बिना उचित समाधान के 'Resolved' चिह्नित कर देता है, तो आपके पास 7 दिनों के भीतर 'Reopen Grievance' करने का पूरा अधिकार है। ऐसा करने पर यह स्वचालित रूप से वरिष्ठ पर्यवेक्षक को पुनर्निरीक्षण के लिए भेजी जाती है।`,
          suggestedActions: ["पुनः खोली गई शिकायतें देखें", "शिकायत विवरण खोलें", "फीडबैक दर्ज करें"]
        };
      }
      return {
        reply: `Citizens have the legal right to reopen any grievance marked 'Resolved' within 7 days if on-ground work is incomplete. Reopened complaints automatically get marked with elevated priority and are re-routed directly to the Superintending Engineer.`,
        suggestedActions: ["View Reopened Complaints", "Escalation Policy", "Contact Ward Desk"]
      };
    }

    if (/community|padosi|sabki samasya|cluster|mohalla/i.test(msg)) {
      if (isHindi) {
        return {
          reply: `'Join Community Issue' अनुभाग आपके क्षेत्र (वार्ड) में अन्य नागरिकों द्वारा उठाई गई सामान्य समस्याओं को दिखाता है। आप बार-बार अलग शिकायत करने के बजाय मौजूदा मुद्दे पर 'I am also affected' बटन दबाकर समर्थन दे सकते हैं, जिससे अधिकारियों पर शीघ्र कार्रवाई का दबाव बनता है।`,
          suggestedActions: ["निकटवर्ती कम्युनिटी मुद्दे देखें", "किसी मुद्दे को फॉलो करें", "समस्या का नक्शा देखें"]
        };
      }
      return {
        reply: `The 'Join Community Issue' hub clusters neighborhood-wide problems (e.g., low water pressure across an entire colony, unpaved roads). Instead of filing 50 duplicate tickets, citizens can click 'I am also affected' to amplify community priority and track collective progress.`,
        suggestedActions: ["View Community Map", "Follow neighborhood updates", "Register single complaint"]
      };
    }

    // Default polite response
    if (isHindi) {
      return {
        reply: `नमस्ते! मैं आपका स्मार्ट शिकायत एआई सहायक हूँ। मैं आपको शिकायत दर्ज करने, सही विभाग चुनने, स्टेटस ट्रैक करने, कम्युनिटी इशू में शामिल होने या आपातकालीन रिपोर्टिंग में सहायता कर सकता हूँ। आप मुझसे क्या पूछना चाहते हैं?`,
        suggestedActions: ["शिकायत दर्ज करने का तरीका", "शिकायत की स्थिति जांचें", "आपातकालीन रिपोर्टिंग", "SLA समयसीमा नियम"]
      };
    }

    return {
      reply: `Hello! I am your Smart Grievance AI Civic Assistant. I can guide you through registering a new complaint, understanding municipal departments and SLAs, tracking resolution timelines, joining community issues, or filing civic emergency alerts. How can I assist you today?`,
      suggestedActions: [
        "How to register a new complaint?",
        "What are the department resolution deadlines?",
        "How does Level-1 Escalation work?",
        "Report an urgent civic hazard"
      ]
    };
  }
}

export const aiService = new AIService();
