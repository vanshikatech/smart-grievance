import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '..', 'data', 'database.json');

// Default initial dataset
function getInitialData() {
  const now = new Date();
  const daysAgo = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
  const daysFromNow = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString();

  return {
    departments: [
      {
        id: "DEP-PWD",
        name: "Public Works Department (PWD)",
        code: "PWD",
        nodalOfficer: "Er. Rameshwar Meena, Chief Engineer (Civic Infra)",
        contact: "pwd-nodal@delhi.gov.in",
        slaStandardDays: 7,
        categories: ["Roads & Infrastructure", "Street Lighting", "Bridges & Flyovers"]
      },
      {
        id: "DEP-DJB",
        name: "Delhi Jal Board (Water & Sewage)",
        code: "DJB",
        nodalOfficer: "Smt. Vandana Saxena, Executive Engineer (Water Supply)",
        contact: "djb-grievance@delhi.gov.in",
        slaStandardDays: 3,
        categories: ["Water Supply & Drainage", "Sewage Overflow", "Pipeline Contamination"]
      },
      {
        id: "DEP-MCD-SWM",
        name: "Municipal Solid Waste & Sanitation",
        code: "MCD-SWM",
        nodalOfficer: "Dr. K. S. Tyagi, Deputy Municipal Commissioner",
        contact: "sanitation-cell@mcd.gov.in",
        slaStandardDays: 2,
        categories: ["Sanitation & Waste", "Garbage Dumps", "Dead Animal Removal"]
      },
      {
        id: "DEP-POWER",
        name: "State Electricity Distribution Board",
        code: "SEDB",
        nodalOfficer: "Er. Alok Srivastava, Superintendent Engineer",
        contact: "power-helpline@bsesdelhi.com",
        slaStandardDays: 1,
        categories: ["Electricity & Power", "Transformer Hazard", "High Tension Wire"]
      },
      {
        id: "DEP-TRAFFIC",
        name: "Urban Traffic & Civic Mobility Authority",
        code: "UTCMA",
        nodalOfficer: "ACP Dilbag Singh, Traffic Enforcement",
        contact: "traffic-control@delhipolice.gov.in",
        slaStandardDays: 4,
        categories: ["Traffic & Encroachment", "Illegal Parking", "Traffic Signal Failure"]
      },
      {
        id: "DEP-HEALTH",
        name: "Public Health & Vector Control Dept",
        code: "PHVCD",
        nodalOfficer: "Dr. Pratibha Roy, Chief Health Officer",
        contact: "health-alert@delhi.gov.in",
        slaStandardDays: 3,
        categories: ["Public Health & Safety", "Dengue/Mosquito Breeding", "Hospital Waste"]
      }
    ],

    complaints: [
      {
        id: "GRV-2026-1042",
        citizenId: "CIT-88219",
        citizenName: "Rajesh Kumar",
        citizenPhone: "+91 98765 43210",
        citizenEmail: "rajesh.k@gmail.com",
        title: "Severe sewage overflow flooding residential lane",
        description: "Main underground sewage pipe has cracked near House 42-B. Toxic black sewage water is spilling across the entire lane, making walking impossible and emitting extreme foul odor. High risk of cholera and dengue.",
        category: "Water Supply & Drainage",
        subcategory: "Sewage Overflow",
        departmentId: "DEP-DJB",
        departmentName: "Delhi Jal Board (Water & Sewage)",
        assignedOfficer: "Er. Sunil Sharma (Senior Executive Engg, Ward 42)",
        priority: "Critical",
        status: "In Progress",
        state: "Delhi",
        district: "South Delhi",
        city: "New Delhi",
        ward: "Ward 42 - Greater Kailash / Kalkaji",
        location: {
          lat: 28.5355,
          lng: 77.2410,
          landmark: "Near Block B Community Hall, Opp House 42-B",
          address: "Lane 4, B-Block, Greater Kailash 1, New Delhi"
        },
        photoUrls: [
          "https://images.unsplash.com/photo-1541888946425-d0fbb1861593?w=800&auto=format&fit=crop&q=60"
        ],
        videoUrl: null,
        language: "en",
        slaDays: 2,
        slaDeadline: daysFromNow(1),
        createdAt: daysAgo(1),
        updatedAt: daysAgo(0.5),
        resolvedAt: null,
        feedback: null,
        escalationReason: null
      },
      {
        id: "GRV-2026-1038",
        citizenId: "CIT-88219",
        citizenName: "Rajesh Kumar",
        citizenPhone: "+91 98765 43210",
        citizenEmail: "rajesh.k@gmail.com",
        title: "Deep hazardous pothole on arterial road junction",
        description: "A 3-foot wide, 8-inch deep crater has formed after recent pipe repairs right at the turning towards Metro Station Gate 2. Multiple two-wheelers have skidded here during night hours.",
        category: "Roads & Infrastructure",
        subcategory: "Potholes & Cave-ins",
        departmentId: "DEP-PWD",
        departmentName: "Public Works Department (PWD)",
        assignedOfficer: "Er. Rameshwar Meena, Chief Engineer",
        priority: "High",
        status: "Escalated",
        state: "Delhi",
        district: "South Delhi",
        city: "New Delhi",
        ward: "Ward 42 - Greater Kailash / Kalkaji",
        location: {
          lat: 28.5385,
          lng: 77.2435,
          landmark: "Near Metro Pillar 142, Kalkaji Turning",
          address: "Nehru Enclave Junction, Outer Ring Rd, New Delhi"
        },
        photoUrls: [
          "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60"
        ],
        videoUrl: null,
        language: "en",
        slaDays: 5,
        slaDeadline: daysAgo(2),
        createdAt: daysAgo(7),
        updatedAt: daysAgo(1),
        resolvedAt: null,
        feedback: null,
        escalationReason: "SLA breached by 48 hours without site inspection report from field team."
      },
      {
        id: "GRV-2026-1025",
        citizenId: "CIT-88219",
        citizenName: "Rajesh Kumar",
        citizenPhone: "+91 98765 43210",
        citizenEmail: "rajesh.k@gmail.com",
        title: "Garbage dump not cleared for 5 consecutive days",
        description: "The municipal secondary waste collection bin is completely overflowing into the market walkway. Stray cattle and dogs are scattering decomposing plastic and waste. Vector menace alert.",
        category: "Sanitation & Waste",
        subcategory: "Garbage Dumps",
        departmentId: "DEP-MCD-SWM",
        departmentName: "Municipal Solid Waste & Sanitation",
        assignedOfficer: "Inspector Vinod Rawat (Sanitation Circle 9)",
        priority: "Medium",
        status: "Resolved",
        state: "Delhi",
        district: "South Delhi",
        city: "New Delhi",
        ward: "Ward 42 - Greater Kailash / Kalkaji",
        location: {
          lat: 28.5320,
          lng: 77.2380,
          landmark: "Behind Central Market Mother Dairy Booth",
          address: "Sector 3 Market Road, South Delhi"
        },
        photoUrls: [
          "https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800&auto=format&fit=crop&q=60"
        ],
        videoUrl: null,
        language: "en",
        slaDays: 2,
        slaDeadline: daysAgo(3),
        createdAt: daysAgo(5),
        updatedAt: daysAgo(2),
        resolvedAt: daysAgo(2),
        feedback: "Waste clearing truck arrived and fully sanitized the area. Bleaching powder sprinkled.",
        escalationReason: null
      },
      {
        id: "GRV-2026-1011",
        citizenId: "CIT-88219",
        citizenName: "Rajesh Kumar",
        citizenPhone: "+91 98765 43210",
        citizenEmail: "rajesh.k@gmail.com",
        title: "Streetlights non-operational on 500m residential stretch",
        description: "Dark stretch of road behind Government Senior Secondary School. None of the 8 sodium vapor and LED poles turn on after sunset, causing serious safety concerns for women and elderly pedestrians.",
        category: "Electricity & Power",
        subcategory: "Street Lighting",
        departmentId: "DEP-POWER",
        departmentName: "State Electricity Distribution Board",
        assignedOfficer: "Junior Engineer Manoj Verma",
        priority: "High",
        status: "Awaiting Verification",
        state: "Delhi",
        district: "South Delhi",
        city: "New Delhi",
        ward: "Ward 42 - Greater Kailash / Kalkaji",
        location: {
          lat: 28.5340,
          lng: 77.2450,
          landmark: "Opposite Govt Boys Senior Secondary School",
          address: "School Lane, Hansraj Marg, New Delhi"
        },
        photoUrls: [],
        videoUrl: null,
        language: "en",
        slaDays: 3,
        slaDeadline: daysFromNow(2),
        createdAt: daysAgo(4),
        updatedAt: daysAgo(0.2),
        resolvedAt: null,
        feedback: "Field technician reported junction box MCB replaced. Waiting for citizen verification on night illumination.",
        escalationReason: null
      },
      {
        id: "GRV-2026-0994",
        citizenId: "CIT-88219",
        citizenName: "Rajesh Kumar",
        citizenPhone: "+91 98765 43210",
        citizenEmail: "rajesh.k@gmail.com",
        title: "Contaminated brown drinking water supply in morning hours",
        description: "Municipal piped water supply has turned muddy and brown with rust particulate and chemical odor. Cannot be used for drinking or cooking. Multiple households reporting stomach infections.",
        category: "Water Supply & Drainage",
        subcategory: "Water Contamination",
        departmentId: "DEP-DJB",
        departmentName: "Delhi Jal Board (Water & Sewage)",
        assignedOfficer: "Smt. Vandana Saxena, Executive Engineer",
        priority: "Critical",
        status: "Reopened",
        state: "Delhi",
        district: "South Delhi",
        city: "New Delhi",
        ward: "Ward 42 - Greater Kailash / Kalkaji",
        location: {
          lat: 28.5360,
          lng: 77.2425,
          landmark: "Near Overhead Water Booster Station #2",
          address: "Pocket C, Alaknanda, New Delhi"
        },
        photoUrls: [],
        videoUrl: null,
        language: "en",
        slaDays: 2,
        slaDeadline: daysFromNow(1),
        createdAt: daysAgo(8),
        updatedAt: daysAgo(1),
        resolvedAt: null,
        feedback: "Water was clean for one afternoon but brown silt returned again. Reopened by citizen.",
        escalationReason: "Recurrent contamination after initial closure."
      },
      {
        id: "GRV-2026-1051",
        citizenId: "CIT-88219",
        citizenName: "Rajesh Kumar",
        citizenPhone: "+91 98765 43210",
        citizenEmail: "rajesh.k@gmail.com",
        title: "Commercial encroachment blocking pedestrian sidewalk and wheelchair ramp",
        description: "Three shops have extended iron sheds, advertising boards, and generators onto the public footpath, forcing schoolchildren and wheelchair users onto heavy traffic road.",
        category: "Traffic & Encroachment",
        subcategory: "Illegal Encroachment",
        departmentId: "DEP-TRAFFIC",
        departmentName: "Urban Traffic & Civic Mobility Authority",
        assignedOfficer: "Pending Department Assignment",
        priority: "Medium",
        status: "Pending",
        state: "Delhi",
        district: "South Delhi",
        city: "New Delhi",
        ward: "Ward 42 - Greater Kailash / Kalkaji",
        location: {
          lat: 28.5372,
          lng: 77.2405,
          landmark: "Near Arya Samaj Temple Crossing",
          address: "Market Promenade, Ward 42, New Delhi"
        },
        photoUrls: [],
        videoUrl: null,
        language: "en",
        slaDays: 4,
        slaDeadline: daysFromNow(3),
        createdAt: daysAgo(0.1),
        updatedAt: daysAgo(0.1),
        resolvedAt: null,
        feedback: null,
        escalationReason: null
      }
    ],

    timeline: [
      // GRV-2026-1042
      {
        id: "TL-1042-1",
        complaintId: "GRV-2026-1042",
        status: "Registered",
        title: "Complaint Registered via Smart Portal",
        description: "Citizen Rajesh Kumar submitted grievance with GPS pin and photographic evidence. AI Completeness verified 95%.",
        timestamp: daysAgo(1),
        actor: "Citizen"
      },
      {
        id: "TL-1042-2",
        complaintId: "GRV-2026-1042",
        status: "Assigned",
        title: "Auto-routed to Delhi Jal Board (Ward 42)",
        description: "Triage engine mapped issue to Sanitation & Drainage Division. Assigned to Er. Sunil Sharma (Senior Executive Engg).",
        timestamp: daysAgo(0.9),
        actor: "Smart Grievance Triage"
      },
      {
        id: "TL-1042-3",
        complaintId: "GRV-2026-1042",
        status: "In Progress",
        title: "Site Inspection Completed & Suction Tanker Mobilized",
        description: "Officer inspection confirmed cracked 12-inch sewer line. Dewatering suction machine deployed to prevent basement flooding.",
        timestamp: daysAgo(0.5),
        actor: "Er. Sunil Sharma"
      },

      // GRV-2026-1038
      {
        id: "TL-1038-1",
        complaintId: "GRV-2026-1038",
        status: "Registered",
        title: "Complaint Lodged",
        description: "Citizen reported dangerous road crater at Nehru Enclave turning.",
        timestamp: daysAgo(7),
        actor: "Citizen"
      },
      {
        id: "TL-1038-2",
        complaintId: "GRV-2026-1038",
        status: "Assigned",
        title: "Assigned to PWD Southern Division",
        description: "SLA set to 5 working days as per Civic Roads charter.",
        timestamp: daysAgo(6.8),
        actor: "System"
      },
      {
        id: "TL-1038-3",
        complaintId: "GRV-2026-1038",
        status: "Escalated",
        title: "Automatic Level-1 SLA Escalation Triggered",
        description: "No site verification logged within mandatory 5-day window. Alert dispatched to Chief Engineer & Nodal Officer.",
        timestamp: daysAgo(1),
        actor: "SLA Monitoring Engine"
      },

      // GRV-2026-1025
      {
        id: "TL-1025-1",
        complaintId: "GRV-2026-1025",
        status: "Registered",
        title: "Complaint Lodged",
        description: "Overflowing garbage dump reported.",
        timestamp: daysAgo(5),
        actor: "Citizen"
      },
      {
        id: "TL-1025-2",
        complaintId: "GRV-2026-1025",
        status: "In Progress",
        title: "Compactor Truck Dispatched",
        description: "Sanitation squad Circle 9 tasked with mechanical clearance.",
        timestamp: daysAgo(3),
        actor: "Inspector Vinod Rawat"
      },
      {
        id: "TL-1025-3",
        complaintId: "GRV-2026-1025",
        status: "Resolved",
        title: "Grievance Marked Resolved",
        description: "Area cleared and disinfected with lime/bleaching powder.",
        timestamp: daysAgo(2),
        actor: "Municipal Sanitation Desk"
      },

      // GRV-2026-1011
      {
        id: "TL-1011-1",
        complaintId: "GRV-2026-1011",
        status: "Registered",
        title: "Complaint Lodged",
        description: "Residential streetlight failure reported.",
        timestamp: daysAgo(4),
        actor: "Citizen"
      },
      {
        id: "TL-1011-2",
        complaintId: "GRV-2026-1011",
        status: "Awaiting Verification",
        title: "Repair Work Completed by Linesman",
        description: "MCB and timer relay replaced on feeder pillar #4. Awaiting night verification by citizen.",
        timestamp: daysAgo(0.2),
        actor: "Junior Engineer Manoj Verma"
      },

      // GRV-2026-0994
      {
        id: "TL-0994-1",
        complaintId: "GRV-2026-0994",
        status: "Registered",
        title: "Water Contamination Complaint Lodged",
        description: "Brown muddy drinking water reported.",
        timestamp: daysAgo(8),
        actor: "Citizen"
      },
      {
        id: "TL-0994-2",
        complaintId: "GRV-2026-0994",
        status: "Resolved",
        title: "Initial Flush Completed",
        description: "Supply line flushed through end-point hydrant.",
        timestamp: daysAgo(4),
        actor: "Delhi Jal Board"
      },
      {
        id: "TL-0994-3",
        complaintId: "GRV-2026-0994",
        status: "Reopened",
        title: "Grievance Reopened by Citizen",
        description: "Citizen reported recurring brown sediment. Assigned for comprehensive pipeline endoscopic inspection.",
        timestamp: daysAgo(1),
        actor: "Citizen"
      },

      // GRV-2026-1051
      {
        id: "TL-1051-1",
        complaintId: "GRV-2026-1051",
        status: "Pending",
        title: "Complaint Received and Queued for Ward Officer Triage",
        description: "Footpath obstruction report logged with GPS coordinates.",
        timestamp: daysAgo(0.1),
        actor: "Smart Grievance Triage"
      }
    ],

    communityIssues: [
      {
        id: "COMM-2026-031",
        title: "Frequent Low Water Pressure & Murky Supply across Pocket C",
        description: "Residents of Pocket C (Blocks 1 through 12) have experienced negligible pipeline pressure for over two weeks, requiring private water tankers. Piped supply arrives with rust particulates.",
        category: "Water Supply & Drainage",
        departmentName: "Delhi Jal Board (Water & Sewage)",
        location: {
          lat: 28.5365,
          lng: 77.2415,
          address: "Pocket C, Alaknanda & CR Park Border, New Delhi"
        },
        affectedCount: 68,
        supporterCitizenIds: ["CIT-88219", "CIT-77102", "CIT-90311"],
        followersCitizenIds: ["CIT-88219"],
        status: "Action Scheduled",
        progressPercent: 45,
        clusterComplaintIds: ["GRV-2026-0994", "GRV-2026-0988", "GRV-2026-0975"],
        recurringAlert: true,
        createdAt: daysAgo(12),
        updatedAt: daysAgo(1),
        lastUpdate: "Hydro-pneumatic booster pump replacement sanctioned. Procurement order issued."
      },
      {
        id: "COMM-2026-024",
        title: "Severe Road Surface Degradation & Open Cable Trenches",
        description: "After fiber optic trenching 3 months ago, the 400m road stretch was left unpaved with gravel heaps and exposed plastic ducting. Major hazard for cyclists and elderly pedestrians.",
        category: "Roads & Infrastructure",
        departmentName: "Public Works Department (PWD)",
        location: {
          lat: 28.5390,
          lng: 77.2440,
          address: "Hansraj College Road towards Outer Ring, Ward 42"
        },
        affectedCount: 114,
        supporterCitizenIds: ["CIT-88219", "CIT-44122"],
        followersCitizenIds: ["CIT-88219"],
        status: "In Progress",
        progressPercent: 70,
        clusterComplaintIds: ["GRV-2026-1038", "GRV-2026-1002", "GRV-2026-0991"],
        recurringAlert: false,
        createdAt: daysAgo(18),
        updatedAt: daysAgo(2),
        lastUpdate: "Wet mix macadam laying 80% complete. Final bituminous asphalt layer scheduled this weekend."
      },
      {
        id: "COMM-2026-042",
        title: "Broken Children's Playground Equipment & Unlit Public Park",
        description: "Central Community Park swings are broken with jagged rusted metal edges. All perimeter high-mast floodlights are dead, causing anti-social gatherings after dark.",
        category: "Public Health & Safety",
        departmentName: "Municipal Horticulture & Parks Division",
        location: {
          lat: 28.5330,
          lng: 77.2370,
          address: "District Park, Block E, Kalkaji Extension"
        },
        affectedCount: 42,
        supporterCitizenIds: [],
        followersCitizenIds: [],
        status: "Investigating",
        progressPercent: 20,
        clusterComplaintIds: [],
        recurringAlert: false,
        createdAt: daysAgo(6),
        updatedAt: daysAgo(1),
        lastUpdate: "Joint inspection by Junior Engineer Horticulture and Electrical Division completed."
      }
    ],

    emergencyReports: [
      {
        id: "EMG-2026-901",
        citizenId: "CIT-88219",
        citizenName: "Rajesh Kumar",
        citizenPhone: "+91 98765 43210",
        category: "Fallen Electric Pole / Exposed High Voltage Wire",
        description: "Heavy branch collapsed onto 11kV electrical transformer cable. Live wire is hanging 4 feet above wet pavement near school bus stop. Sparks observed.",
        location: {
          lat: 28.5342,
          lng: 77.2438,
          address: "Hansraj Marg near Gate 4, Senior Secondary School"
        },
        priority: "CRITICAL",
        status: "Dispatched",
        dispatchedUnit: "BSES Southern Emergency Breakdown Van #12",
        officialNotice: "Feeder sub-station tripped remotely at 21:14. Ground crew on site isolating line.",
        photoUrl: "https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=800&auto=format&fit=crop&q=60",
        createdAt: daysAgo(0.05)
      }
    ]
  };
}

class DatabaseService {
  constructor() {
    this.ensureInitialized();
  }

  ensureInitialized() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        const initial = getInitialData();
        fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      } else {
        // Read to verify valid JSON
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        JSON.parse(raw);
      }
    } catch (err) {
      console.warn('Re-initializing database due to read issue:', err.message);
      const initial = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    }
  }

  read() {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      this.ensureInitialized();
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  }

  write(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }

  // Complaints
  getComplaints(filters = {}) {
    const data = this.read();
    let results = [...data.complaints];

    if (filters.status && filters.status !== 'All') {
      results = results.filter(c => c.status.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.category && filters.category !== 'All') {
      results = results.filter(c => c.category.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.department && filters.department !== 'All') {
      results = results.filter(c => c.departmentName.toLowerCase().includes(filters.department.toLowerCase()) || c.departmentId === filters.department);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q) ||
        (c.location && c.location.landmark && c.location.landmark.toLowerCase().includes(q))
      );
    }

    if (filters.sortBy === 'priority') {
      const rank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      results.sort((a, b) => (rank[b.priority] || 0) - (rank[a.priority] || 0));
    } else {
      // Default newest first
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return results;
  }

  getComplaintById(id) {
    const data = this.read();
    const complaint = data.complaints.find(c => c.id === id);
    if (!complaint) return null;
    const timeline = data.timeline.filter(t => t.complaintId === id).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    return { ...complaint, timeline };
  }

  createComplaint(complaintData) {
    const data = this.read();
    const count = data.complaints.length + 1052;
    const id = `GRV-2026-${count}`;
    const now = new Date();
    
    // SLA calculation based on priority
    let slaDays = 4;
    if (complaintData.priority === 'Critical') slaDays = 1;
    else if (complaintData.priority === 'High') slaDays = 3;
    else if (complaintData.priority === 'Medium') slaDays = 5;
    else if (complaintData.priority === 'Low') slaDays = 7;

    const slaDeadline = new Date(now.getTime() + slaDays * 24 * 60 * 60 * 1000).toISOString();

    const newComplaint = {
      id,
      citizenId: complaintData.citizenId || "CIT-88219",
      citizenName: complaintData.citizenName || "Rajesh Kumar",
      citizenPhone: complaintData.citizenPhone || "+91 98765 43210",
      citizenEmail: complaintData.citizenEmail || "rajesh.k@gmail.com",
      title: complaintData.title,
      description: complaintData.description,
      category: complaintData.category,
      subcategory: complaintData.subcategory || "General",
      departmentId: complaintData.departmentId || "DEP-PWD",
      departmentName: complaintData.departmentName || "Public Works Department (PWD)",
      assignedOfficer: "Pending Department Assignment",
      priority: complaintData.priority || "Medium",
      status: "Pending",
      state: complaintData.state || "Delhi",
      district: complaintData.district || "South Delhi",
      city: complaintData.city || "New Delhi",
      ward: complaintData.ward || "Ward 42 - Greater Kailash / Kalkaji",
      location: complaintData.location || {
        lat: 28.5355,
        lng: 77.2410,
        landmark: complaintData.landmark || "Ward 42 Area",
        address: complaintData.address || "South Delhi, New Delhi"
      },
      photoUrls: complaintData.photoUrls || [],
      videoUrl: complaintData.videoUrl || null,
      language: complaintData.language || "en",
      slaDays,
      slaDeadline,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      resolvedAt: null,
      feedback: null,
      escalationReason: null
    };

    data.complaints.unshift(newComplaint);

    // Initial timeline event
    data.timeline.push({
      id: `TL-${count}-1`,
      complaintId: id,
      status: "Registered",
      title: "Complaint Registered via Smart Portal",
      description: `Citizen registered complaint "${newComplaint.title}". AI Triage routed to ${newComplaint.departmentName}. Mandatory SLA: ${slaDays} days.`,
      timestamp: now.toISOString(),
      actor: "Citizen"
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  // Calculate live statistics
  getStats(citizenId = "CIT-88219") {
    const data = this.read();
    const citizenComplaints = data.complaints.filter(c => !citizenId || c.citizenId === citizenId);

    const stats = {
      total: citizenComplaints.length,
      pending: citizenComplaints.filter(c => c.status === 'Pending').length,
      inProgress: citizenComplaints.filter(c => c.status === 'In Progress').length,
      resolved: citizenComplaints.filter(c => c.status === 'Resolved').length,
      reopened: citizenComplaints.filter(c => c.status === 'Reopened').length,
      escalated: citizenComplaints.filter(c => c.status === 'Escalated').length,
      awaitingVerification: citizenComplaints.filter(c => c.status === 'Awaiting Verification').length
    };

    return stats;
  }

  // Community Issues
  getCommunityIssues() {
    const data = this.read();
    return data.communityIssues.sort((a, b) => b.affectedCount - a.affectedCount);
  }

  supportCommunityIssue(issueId, citizenId = "CIT-88219") {
    const data = this.read();
    const issue = data.communityIssues.find(i => i.id === issueId);
    if (!issue) return null;

    if (!issue.supporterCitizenIds) issue.supporterCitizenIds = [];
    const index = issue.supporterCitizenIds.indexOf(citizenId);
    let supported = false;

    if (index === -1) {
      issue.supporterCitizenIds.push(citizenId);
      issue.affectedCount += 1;
      supported = true;
    } else {
      issue.supporterCitizenIds.splice(index, 1);
      issue.affectedCount = Math.max(1, issue.affectedCount - 1);
      supported = false;
    }

    issue.updatedAt = new Date().toISOString();
    this.write(data);
    return { issue, supported };
  }

  followCommunityIssue(issueId, citizenId = "CIT-88219") {
    const data = this.read();
    const issue = data.communityIssues.find(i => i.id === issueId);
    if (!issue) return null;

    if (!issue.followersCitizenIds) issue.followersCitizenIds = [];
    const index = issue.followersCitizenIds.indexOf(citizenId);
    let following = false;

    if (index === -1) {
      issue.followersCitizenIds.push(citizenId);
      following = true;
    } else {
      issue.followersCitizenIds.splice(index, 1);
      following = false;
    }

    issue.updatedAt = new Date().toISOString();
    this.write(data);
    return { issue, following };
  }

  // Emergency Reports
  createEmergencyReport(reportData) {
    const data = this.read();
    const count = data.emergencyReports.length + 902;
    const id = `EMG-2026-${count}`;
    const now = new Date();

    const newReport = {
      id,
      citizenId: reportData.citizenId || "CIT-88219",
      citizenName: reportData.citizenName || "Rajesh Kumar",
      citizenPhone: reportData.citizenPhone || "+91 98765 43210",
      category: reportData.category,
      description: reportData.description,
      location: reportData.location || {
        lat: 28.5355,
        lng: 77.2410,
        address: reportData.address || "South Delhi Emergency Location"
      },
      priority: "CRITICAL",
      status: "Dispatched",
      dispatchedUnit: "Ward 42 Rapid Response Civic Taskforce",
      officialNotice: "Emergency priority beacon broadcast to nodal authority. For immediate life-safety emergencies, citizens must also dial 112.",
      photoUrl: reportData.photoUrl || null,
      videoUrl: reportData.videoUrl || null,
      createdAt: now.toISOString()
    };

    data.emergencyReports.unshift(newReport);
    this.write(data);
    return newReport;
  }

  getEmergencyReports(citizenId = "CIT-88219") {
    const data = this.read();
    return data.emergencyReports.filter(r => !citizenId || r.citizenId === citizenId);
  }

  // Departments
  getDepartments() {
    const data = this.read();
    return data.departments;
  }

  // Officers & Authentication
  getOfficers() {
    const data = this.read();
    if (!data.officers || !data.officers.length) {
      data.officers = [
        {
          id: "OFF-DJB-01",
          name: "Er. Sunil Sharma",
          fullName: "Er. Sunil Sharma (Senior Executive Engg, Ward 42)",
          designation: "Senior Executive Engineer (Drainage & Water)",
          departmentId: "DEP-DJB",
          departmentName: "Delhi Jal Board (Water & Sewage)",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "sunil.sharma@djb.delhi.gov.in",
          phone: "+91 98112 34567",
          avatar: "SS",
          activeJurisdiction: "Ward 42, South Delhi"
        },
        {
          id: "OFF-PWD-01",
          name: "Er. Rameshwar Meena",
          fullName: "Er. Rameshwar Meena, Chief Engineer",
          designation: "Chief Engineer (Civic Infra)",
          departmentId: "DEP-PWD",
          departmentName: "Public Works Department (PWD)",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "rameshwar.meena@pwd.delhi.gov.in",
          phone: "+91 98223 45678",
          avatar: "RM",
          activeJurisdiction: "South Delhi Circle"
        },
        {
          id: "OFF-MCD-01",
          name: "Inspector Vinod Rawat",
          fullName: "Inspector Vinod Rawat (Sanitation Circle 9)",
          designation: "Sanitation Inspector (Circle 9)",
          departmentId: "DEP-MCD-SWM",
          departmentName: "Municipal Solid Waste & Sanitation",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "vinod.rawat@mcd.delhi.gov.in",
          phone: "+91 98334 56789",
          avatar: "VR",
          activeJurisdiction: "Ward 42, Circle 9"
        },
        {
          id: "OFF-POWER-01",
          name: "Junior Engineer Manoj Verma",
          fullName: "Junior Engineer Manoj Verma",
          designation: "Junior Engineer (Feeder & Relays)",
          departmentId: "DEP-POWER",
          departmentName: "State Electricity Distribution Board",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "manoj.verma@bsesdelhi.com",
          phone: "+91 98445 67890",
          avatar: "MV",
          activeJurisdiction: "Ward 42, South Feeder"
        }
      ];
      this.write(data);
    }
    return data.officers;
  }

  // Officer Statistics
  getOfficerStats(officerName = "Sunil Sharma", departmentId = "DEP-DJB") {
    const data = this.read();
    const now = new Date();

    const officerComplaints = data.complaints.filter(c => {
      const matchName = officerName && c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(officerName.toLowerCase());
      const matchDept = departmentId && (c.departmentId === departmentId || (c.departmentName && c.departmentName.toLowerCase().includes("jal board")));
      return matchName || matchDept;
    });

    const nearingThresholdMs = 24 * 60 * 60 * 1000; // 24 hours

    const stats = {
      totalAssigned: officerComplaints.length,
      newComplaints: officerComplaints.filter(c => c.status === 'Pending' || c.status === 'Assigned').length,
      pendingComplaints: officerComplaints.filter(c => c.status === 'Pending' || c.status === 'More Information Required').length,
      inProgressComplaints: officerComplaints.filter(c => c.status === 'In Progress' || c.status === 'Acknowledged' || c.status === 'Action Taken').length,
      resolvedComplaints: officerComplaints.filter(c => c.status === 'Resolved').length,
      escalatedComplaints: officerComplaints.filter(c => c.status === 'Escalated').length,
      nearingDeadlineComplaints: officerComplaints.filter(c => {
        if (c.status === 'Resolved') return false;
        const deadline = new Date(c.slaDeadline);
        const diff = deadline.getTime() - now.getTime();
        return diff > 0 && diff <= nearingThresholdMs;
      }).length,
      overdueComplaints: officerComplaints.filter(c => {
        if (c.status === 'Resolved') return false;
        return now.getTime() > new Date(c.slaDeadline).getTime();
      }).length,
      categoryDistribution: {},
      priorityDistribution: { Critical: 0, High: 0, Medium: 0, Low: 0 }
    };

    officerComplaints.forEach(c => {
      stats.categoryDistribution[c.category] = (stats.categoryDistribution[c.category] || 0) + 1;
      if (stats.priorityDistribution[c.priority] !== undefined) {
        stats.priorityDistribution[c.priority] += 1;
      }
    });

    const resolvedInSLA = officerComplaints.filter(c => c.status === 'Resolved' && (!c.resolvedAt || new Date(c.resolvedAt) <= new Date(c.slaDeadline))).length;
    stats.slaComplianceRate = stats.resolvedComplaints > 0 
      ? Math.round((resolvedInSLA / stats.resolvedComplaints) * 100) 
      : 85;

    return stats;
  }

  // Officer Assigned Complaints with Filters & Pagination
  getOfficerComplaints(officerNameParam = "Sunil Sharma", filtersParam = {}) {
    let officerName = officerNameParam;
    let filters = filtersParam;

    if (typeof officerNameParam === 'object' && officerNameParam !== null) {
      filters = officerNameParam;
      officerName = filters.officerName || "Sunil Sharma";
    }

    const data = this.read();
    const searchOfficer = (typeof officerName === 'string') ? officerName.toLowerCase().trim() : '';

    let results = data.complaints.filter(c => {
      if (!searchOfficer || searchOfficer === 'all') return true;
      const matchName = c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(searchOfficer);
      const matchDept = filters.departmentId && (c.departmentId === filters.departmentId);
      return matchName || matchDept;
    });

    if (filters.status && filters.status !== 'All') {
      results = results.filter(c => c.status.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.category && filters.category !== 'All') {
      results = results.filter(c => c.category.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.priority && filters.priority !== 'All') {
      results = results.filter(c => c.priority.toLowerCase() === filters.priority.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.citizenName.toLowerCase().includes(q) ||
        (c.location && c.location.landmark && c.location.landmark.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (filters.sortBy === 'deadline') {
      results.sort((a, b) => new Date(a.slaDeadline || 0) - new Date(b.slaDeadline || 0));
    } else if (filters.sortBy === 'priority') {
      const rank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      results.sort((a, b) => (rank[b.priority] || 0) - (rank[a.priority] || 0));
    } else {
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const total = results.length;
    const page = parseInt(filters.page || 1, 10);
    const limit = parseInt(filters.limit || 10, 10);
    const startIndex = (page - 1) * limit;
    const paginated = results.slice(startIndex, startIndex + limit);

    return {
      complaints: paginated,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  // Update Complaint Status with State Machine Validation
  updateComplaintStatus(id, newStatus, officerName = "Er. Sunil Sharma", remarks = '', reason = '') {
    const data = this.read();
    const complaint = data.complaints.find(c => c.id === id);
    if (!complaint) return null;

    const validTransitions = {
      'Pending': ['Acknowledged', 'In Progress', 'Assigned', 'Escalated'],
      'Assigned': ['Acknowledged', 'In Progress', 'More Information Required', 'Escalated'],
      'Acknowledged': ['In Progress', 'Action Taken', 'More Information Required', 'Escalated'],
      'In Progress': ['Action Taken', 'Resolved', 'More Information Required', 'Escalated'],
      'More Information Required': ['Acknowledged', 'In Progress'],
      'Action Taken': ['Resolved', 'Awaiting Verification', 'In Progress'],
      'Awaiting Verification': ['Resolved', 'Reopened'],
      'Reopened': ['In Progress', 'Action Taken', 'Escalated'],
      'Escalated': ['In Progress', 'Action Taken', 'Resolved'],
      'Resolved': ['Reopened']
    };

    const allowed = validTransitions[complaint.status] || [];
    if (!allowed.includes(newStatus) && newStatus !== complaint.status) {
      throw new Error(`Invalid status transition from "${complaint.status}" to "${newStatus}". Allowed transitions: ${allowed.join(', ')}`);
    }

    const previousStatus = complaint.status;
    complaint.status = newStatus;
    complaint.updatedAt = new Date().toISOString();

    if (newStatus === 'Resolved') {
      complaint.resolvedAt = new Date().toISOString();
    }
    if (newStatus === 'Escalated') {
      complaint.escalationReason = reason || remarks || "Level-1 SLA breach or departmental escalation logged by officer.";
    }

    // Add Timeline Event
    data.timeline.push({
      id: `TL-${id}-${Date.now()}`,
      complaintId: id,
      status: newStatus,
      title: `Status Updated to "${newStatus}"`,
      description: remarks || `Officer ${officerName} moved status from ${previousStatus} to ${newStatus}.`,
      timestamp: new Date().toISOString(),
      actor: officerName
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  // Add Site Inspection & Investigation Remarks
  addInvestigationLog(id, logData) {
    const data = this.read();
    const complaint = data.complaints.find(c => c.id === id);
    if (!complaint) return null;

    if (!complaint.investigationLogs) complaint.investigationLogs = [];

    const newLog = {
      id: `INV-${Date.now()}`,
      officerName: logData.officerName || "Er. Sunil Sharma",
      remarks: logData.remarks || "",
      inspectionDetails: logData.inspectionDetails || "",
      evidenceUrls: logData.evidenceUrls || [],
      internalNotes: logData.internalNotes || "",
      actionTaken: logData.actionTaken || "",
      createdAt: new Date().toISOString()
    };

    complaint.investigationLogs.push(newLog);
    complaint.updatedAt = new Date().toISOString();

    // If new evidence photos provided, append to photoUrls
    if (logData.evidenceUrls && logData.evidenceUrls.length) {
      complaint.photoUrls = [...(complaint.photoUrls || []), ...logData.evidenceUrls];
    }

    // If inspection details provided, add public timeline milestone
    if (logData.inspectionDetails || logData.actionTaken) {
      data.timeline.push({
        id: `TL-INV-${id}-${Date.now()}`,
        complaintId: id,
        status: complaint.status,
        title: "Site Inspection & Action Logged by Field Officer",
        description: `${logData.inspectionDetails ? 'Inspection: ' + logData.inspectionDetails + '. ' : ''}${logData.actionTaken ? 'Action: ' + logData.actionTaken : ''}`,
        timestamp: new Date().toISOString(),
        actor: logData.officerName || "Field Officer",
        isInternal: false
      });
    }

    // Internal notes kept distinct and flagged
    if (logData.internalNotes) {
      data.timeline.push({
        id: `TL-INT-${id}-${Date.now()}`,
        complaintId: id,
        status: complaint.status,
        title: "Internal Departmental Note Recorded",
        description: logData.internalNotes,
        timestamp: new Date().toISOString(),
        actor: logData.officerName || "Field Officer",
        isInternal: true
      });
    }

    this.write(data);
    return this.getComplaintById(id);
  }

  // Submit Official Action Taken Report (ATR)
  submitATR(id, atrData) {
    const data = this.read();
    const complaint = data.complaints.find(c => c.id === id);
    if (!complaint) return null;

    const newATR = {
      id: `ATR-${id}`,
      complaintId: id,
      summary: atrData.summary,
      findings: atrData.findings,
      resolutionDescription: atrData.resolutionDescription,
      supportingImages: atrData.supportingImages || [],
      completionDate: atrData.completionDate || new Date().toISOString(),
      officerName: atrData.officerName || "Er. Sunil Sharma",
      officerDesignation: atrData.officerDesignation || "Senior Executive Engineer",
      additionalRemarks: atrData.additionalRemarks || "",
      submittedAt: new Date().toISOString()
    };

    complaint.atr = newATR;
    complaint.status = atrData.isFinalResolution !== false ? 'Resolved' : 'Action Taken';
    complaint.resolvedAt = complaint.status === 'Resolved' ? new Date().toISOString() : null;
    complaint.updatedAt = new Date().toISOString();

    if (atrData.supportingImages && atrData.supportingImages.length) {
      complaint.photoUrls = [...(complaint.photoUrls || []), ...atrData.supportingImages];
    }

    data.timeline.push({
      id: `TL-ATR-${id}-${Date.now()}`,
      complaintId: id,
      status: complaint.status,
      title: "Official Action Taken Report (ATR) Submitted",
      description: `Official ATR submitted by ${newATR.officerName}. Summary: "${newATR.summary}". Resolution: ${newATR.resolutionDescription}`,
      timestamp: new Date().toISOString(),
      actor: newATR.officerName,
      isATR: true,
      atrId: newATR.id
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  // Officer Notification Feed
  getOfficerNotifications(officerName = "Sunil Sharma") {
    const data = this.read();
    const now = new Date();
    const notifications = [];

    const officerComplaints = data.complaints.filter(c => 
      !officerName || (c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(officerName.toLowerCase()))
    );

    officerComplaints.forEach((c, idx) => {
      const deadline = new Date(c.slaDeadline);
      const diffHours = Math.round((deadline.getTime() - now.getTime()) / (1000 * 60 * 60));

      // Escalated alert
      if (c.status === 'Escalated') {
        notifications.push({
          id: `NOTIF-ESC-${c.id}`,
          type: 'escalation',
          priority: 'urgent',
          title: `Level-1 Escalation Alert: ${c.id}`,
          message: `Complaint has breached SLA deadline. Alert sent to Chief Engineer. ${c.escalationReason || ''}`,
          time: "Immediate Action Required",
          complaintId: c.id
        });
      }

      // Reopened alert
      if (c.status === 'Reopened') {
        notifications.push({
          id: `NOTIF-REOPEN-${c.id}`,
          type: 'reopened',
          priority: 'high',
          title: `Grievance Reopened: ${c.id}`,
          message: `Citizen reopened grievance regarding "${c.title}". Priority auto-raised.`,
          time: "Recent Citizen Feedback",
          complaintId: c.id
        });
      }

      // Nearing SLA deadline alert
      if (c.status !== 'Resolved' && diffHours > 0 && diffHours <= 24) {
        notifications.push({
          id: `NOTIF-SLA-${c.id}`,
          type: 'sla_warning',
          priority: 'high',
          title: `SLA Deadline Approaching: ${c.id}`,
          message: `Only ${diffHours} hours remaining before mandatory Right to Services SLA breach.`,
          time: `${diffHours}h left`,
          complaintId: c.id
        });
      }

      // Overdue alert
      if (c.status !== 'Resolved' && diffHours <= 0 && c.status !== 'Escalated') {
        notifications.push({
          id: `NOTIF-OVERDUE-${c.id}`,
          type: 'overdue',
          priority: 'critical',
          title: `Overdue Task: ${c.id}`,
          message: `SLA expired by ${Math.abs(diffHours)} hours. Immediate inspection update needed.`,
          time: `${Math.abs(diffHours)}h overdue`,
          complaintId: c.id
        });
      }
    });

    return notifications;
  }
}

export const dbService = new DatabaseService();
