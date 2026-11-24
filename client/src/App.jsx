import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/layout/Header.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import AdminDashboard from './components/admin/AdminDashboard.jsx';
import OfficerHeader from './components/officer/OfficerHeader.jsx';
import OfficerSidebar from './components/officer/OfficerSidebar.jsx';
import OfficerDashboard from './components/officer/OfficerDashboard.jsx';
import ConfirmationModal from './components/common/ConfirmationModal.jsx';
import CommunityMap from './components/common/CommunityMap.jsx';
import { useToast } from './components/common/Toast.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LandingPage from './components/landing/LandingPage.jsx';
import LoginPage from './components/auth/LoginPage.jsx';
import RegisterPage from './components/auth/RegisterPage.jsx';
import ForgotPasswordPage from './components/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './components/auth/ResetPasswordPage.jsx';
import {
  fetchStats,
  fetchComplaints,
  fetchComplaintById,
  submitComplaint,
  fetchCommunityIssues,
  toggleSupportIssue,
  toggleFollowIssue,
  submitEmergencyReport,
  fetchEmergencyReports,
  analyzeComplaintWithAI,
  enhanceDescriptionWithAI,
  sendChatMessageToAI,
  fetchOfficers,
  fetchOfficerStats,
  fetchOfficerComplaints,
  fetchOfficerNotifications,
  updateComplaintStatus,
  submitInvestigationLog,
  submitActionTakenReport
} from './services/api.js';
import { isSupabaseConfigured } from './services/supabase.js';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  MapPin,
  FileText,
  PlusCircle,
  Users2,
  AlertOctagon,
  Bot,
  Filter,
  RefreshCw,
  Printer,
  X,
  Send,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  Building2,
  Phone,
  Flame,
  ChevronRight,
  UserCheck,
  ThumbsUp,
  Bell,
  Menu,
  ExternalLink,
  Search,
  Mic,
  MicOff,
  Navigation,
  Upload,
  Image,
  Trash2,
  AlertCircle,
  Layers,
  FileCheck,
  ArrowRightLeft,
  Map as MapIcon
} from 'lucide-react';

// Robust initial seed data matching Supabase / server schema for flawless offline/dev operation
const INITIAL_STATS = {
  total: 6,
  pending: 1,
  inProgress: 1,
  resolved: 1,
  reopened: 1,
  escalated: 1,
  awaitingVerification: 1
};

const INITIAL_COMPLAINTS = [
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
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    location: {
      landmark: "Near Block B Community Hall, Opp House 42-B",
      address: "Lane 4, B-Block, Greater Kailash 1, New Delhi",
      lat: 28.5355,
      lng: 77.2410
    },
    photoUrls: [
      "https://images.unsplash.com/photo-1541888946425-d0fbb1861593?w=800&auto=format&fit=crop&q=60"
    ],
    slaDays: 2,
    slaDeadline: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    timeline: [
      {
        id: "TL-1042-1",
        title: "Complaint Registered via Smart Portal",
        description: "Citizen Rajesh Kumar submitted grievance with GPS pin and photo. AI Completeness verified 95%.",
        timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        actor: "Citizen"
      },
      {
        id: "TL-1042-2",
        title: "Auto-routed to Delhi Jal Board (Ward 42)",
        description: "Triage engine mapped issue to Sanitation & Drainage Division. Assigned to Er. Sunil Sharma.",
        timestamp: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        actor: "Smart Grievance Triage"
      },
      {
        id: "TL-1042-3",
        title: "Site Inspection Completed & Suction Tanker Mobilized",
        description: "Officer inspection confirmed cracked 12-inch sewer line. Dewatering suction machine deployed to prevent basement flooding.",
        timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
        actor: "Er. Sunil Sharma"
      }
    ]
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
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    location: {
      landmark: "Near Metro Pillar 142, Kalkaji Turning",
      address: "Nehru Enclave Junction, Outer Ring Rd, New Delhi",
      lat: 28.5385,
      lng: 77.2435
    },
    photoUrls: [
      "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60"
    ],
    slaDays: 5,
    slaDeadline: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    escalationReason: "SLA breached by 48 hours without site inspection report from field team.",
    timeline: [
      {
        id: "TL-1038-1",
        title: "Complaint Lodged",
        description: "Citizen reported dangerous road crater at Nehru Enclave turning.",
        timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
        actor: "Citizen"
      },
      {
        id: "TL-1038-2",
        title: "Assigned to PWD Southern Division",
        description: "SLA set to 5 working days as per Civic Roads charter.",
        timestamp: new Date(Date.now() - 6.8 * 24 * 3600 * 1000).toISOString(),
        actor: "System"
      },
      {
        id: "TL-1038-3",
        title: "Automatic Level-1 SLA Escalation Triggered",
        description: "No site verification logged within mandatory 5-day window. Alert dispatched to Chief Engineer & Nodal Officer.",
        timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        actor: "SLA Monitoring Engine"
      }
    ]
  },
  {
    id: "GRV-2026-1025",
    citizenId: "CIT-88219",
    citizenName: "Rajesh Kumar",
    citizenPhone: "+91 98765 43210",
    citizenEmail: "rajesh.k@gmail.com",
    title: "Garbage dump not cleared for 5 consecutive days",
    description: "The municipal secondary waste collection bin is completely overflowing into the market walkway. Stray cattle and dogs are scattering decomposing plastic and waste.",
    category: "Sanitation & Waste",
    subcategory: "Garbage Dumps",
    departmentId: "DEP-MCD-SWM",
    departmentName: "Municipal Solid Waste & Sanitation",
    assignedOfficer: "Inspector Vinod Rawat (Sanitation Circle 9)",
    priority: "Medium",
    status: "Resolved",
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    location: {
      landmark: "Behind Central Market Mother Dairy Booth",
      address: "Sector 3 Market Road, South Delhi",
      lat: 28.5320,
      lng: 77.2380
    },
    photoUrls: [
      "https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800&auto=format&fit=crop&q=60"
    ],
    slaDays: 2,
    slaDeadline: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    feedback: "Waste clearing truck arrived and fully sanitized the area. Bleaching powder sprinkled.",
    atr: {
      summary: "Secondary bin cleared, high-pressure jet wash applied, and bleaching powder disinfectant dispersed across market perimeter.",
      findings: "Overflow caused by unauthorized commercial bulk waste dumping by nearby restaurants outside allotted night-deposit hours.",
      resolutionDetails: "Two 8-ton compactor trucks deployed. Area disinfected with 50kg lime and sodium hypochlorite solution. Night surveillance patrols alerted.",
      completionDate: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString().split('T')[0],
      additionalRemarks: "Market Association requested to enforce segregation guidelines. Commercial challan warnings issued.",
      officerName: "Inspector Vinod Rawat",
      officerDesignation: "Sanitation & Public Health Inspector",
      department: "Municipal Solid Waste & Sanitation",
      evidencePhotos: [
        "https://images.unsplash.com/photo-1541888946425-d0fbb1862671?w=800&auto=format&fit=crop&q=60"
      ]
    },
    timeline: [
      {
        id: "TL-1025-1",
        title: "Complaint Lodged",
        description: "Overflowing garbage dump reported.",
        timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
        actor: "Citizen"
      },
      {
        id: "TL-1025-2",
        title: "Compactor Truck Dispatched",
        description: "Sanitation squad Circle 9 tasked with mechanical clearance.",
        timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        actor: "Inspector Vinod Rawat"
      },
      {
        id: "TL-1025-3",
        title: "Grievance Marked Resolved",
        description: "Area cleared and disinfected with lime/bleaching powder.",
        timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
        actor: "Municipal Sanitation Desk"
      }
    ]
  },
  {
    id: "GRV-2026-1011",
    citizenId: "CIT-88219",
    citizenName: "Rajesh Kumar",
    citizenPhone: "+91 98765 43210",
    citizenEmail: "rajesh.k@gmail.com",
    title: "Streetlights non-operational on 500m residential stretch",
    description: "Dark stretch of road behind Government Senior Secondary School. None of the 8 sodium vapor and LED poles turn on after sunset, causing serious safety concerns.",
    category: "Electricity & Power",
    subcategory: "Street Lighting",
    departmentId: "DEP-POWER",
    departmentName: "State Electricity Distribution Board",
    assignedOfficer: "Junior Engineer Manoj Verma",
    priority: "High",
    status: "Awaiting Verification",
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    location: {
      landmark: "Opposite Govt Boys Senior Secondary School",
      address: "School Lane, Hansraj Marg, New Delhi",
      lat: 28.5340,
      lng: 77.2450
    },
    slaDays: 3,
    slaDeadline: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    feedback: "Field technician reported junction box MCB replaced. Waiting for citizen verification on night illumination.",
    timeline: [
      {
        id: "TL-1011-1",
        title: "Complaint Lodged",
        description: "Residential streetlight failure reported.",
        timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
        actor: "Citizen"
      },
      {
        id: "TL-1011-2",
        title: "Repair Work Completed by Linesman",
        description: "MCB and timer relay replaced on feeder pillar #4. Awaiting night verification by citizen.",
        timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        actor: "Junior Engineer Manoj Verma"
      }
    ]
  },
  {
    id: "GRV-2026-0994",
    citizenId: "CIT-88219",
    citizenName: "Rajesh Kumar",
    citizenPhone: "+91 98765 43210",
    citizenEmail: "rajesh.k@gmail.com",
    title: "Contaminated brown drinking water supply in morning hours",
    description: "Municipal piped water supply has turned muddy and brown with rust particulate and chemical odor. Cannot be used for drinking or cooking.",
    category: "Water Supply & Drainage",
    subcategory: "Water Contamination",
    departmentId: "DEP-DJB",
    departmentName: "Delhi Jal Board (Water & Sewage)",
    assignedOfficer: "Smt. Vandana Saxena, Executive Engineer",
    priority: "Critical",
    status: "Reopened",
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    location: {
      landmark: "Near Overhead Water Booster Station #2",
      address: "Pocket C, Alaknanda, New Delhi",
      lat: 28.5360,
      lng: 77.2425
    },
    slaDays: 2,
    slaDeadline: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
    escalationReason: "Recurrent contamination after initial closure.",
    timeline: [
      {
        id: "TL-0994-1",
        title: "Water Contamination Complaint Lodged",
        description: "Brown muddy drinking water reported.",
        timestamp: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
        actor: "Citizen"
      },
      {
        id: "TL-0994-2",
        title: "Initial Flush Completed",
        description: "Supply line flushed through end-point hydrant.",
        timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
        actor: "Delhi Jal Board"
      },
      {
        id: "TL-0994-3",
        title: "Grievance Reopened by Citizen",
        description: "Citizen reported recurring brown sediment. Assigned for comprehensive pipeline endoscopic inspection.",
        timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        actor: "Citizen"
      }
    ]
  },
  {
    id: "GRV-2026-1051",
    citizenId: "CIT-88219",
    citizenName: "Rajesh Kumar",
    citizenPhone: "+91 98765 43210",
    citizenEmail: "rajesh.k@gmail.com",
    title: "Commercial encroachment blocking pedestrian sidewalk and wheelchair ramp",
    description: "Three shops have extended iron sheds, advertising boards, and generators onto the public footpath, forcing schoolchildren onto heavy traffic road.",
    category: "Traffic & Encroachment",
    subcategory: "Illegal Encroachment",
    departmentId: "DEP-TRAFFIC",
    departmentName: "Urban Traffic & Civic Mobility Authority",
    assignedOfficer: "Pending Department Assignment",
    priority: "Medium",
    status: "Pending",
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    location: {
      landmark: "Near Arya Samaj Temple Crossing",
      address: "Market Promenade, Ward 42, New Delhi",
      lat: 28.5372,
      lng: 77.2405
    },
    slaDays: 4,
    slaDeadline: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    timeline: [
      {
        id: "TL-1051-1",
        title: "Complaint Received and Queued for Ward Officer Triage",
        description: "Footpath obstruction report logged with GPS coordinates.",
        timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        actor: "Smart Grievance Triage"
      }
    ]
  }
];

const INITIAL_COMMUNITY_ISSUES = [
  {
    id: "COMM-2026-031",
    title: "Frequent Low Water Pressure & Murky Supply across Pocket C",
    description: "Residents of Pocket C (Blocks 1 through 12) have experienced negligible pipeline pressure for over two weeks, requiring private water tankers. Piped supply arrives with rust particulates.",
    category: "Water Supply & Drainage",
    departmentName: "Delhi Jal Board (Water & Sewage)",
    location: { 
      address: "Pocket C, Alaknanda & CR Park Border, New Delhi",
      lat: 28.5365,
      lng: 77.2415
    },
    affectedCount: 68,
    supporterCitizenIds: ["CIT-88219", "CIT-77102", "CIT-90311"],
    followersCitizenIds: ["CIT-88219"],
    status: "Action Scheduled",
    progressPercent: 45,
    recurringAlert: true,
    lastUpdate: "Hydro-pneumatic booster pump replacement sanctioned. Procurement order issued."
  },
  {
    id: "COMM-2026-024",
    title: "Severe Road Surface Degradation & Open Cable Trenches",
    description: "After fiber optic trenching 3 months ago, the 400m road stretch was left unpaved with gravel heaps and exposed plastic ducting. Major hazard for cyclists and elderly pedestrians.",
    category: "Roads & Infrastructure",
    departmentName: "Public Works Department (PWD)",
    location: { 
      address: "Hansraj College Road towards Outer Ring, Ward 42",
      lat: 28.5390,
      lng: 77.2440
    },
    affectedCount: 114,
    supporterCitizenIds: ["CIT-88219"],
    followersCitizenIds: ["CIT-88219"],
    status: "In Progress",
    progressPercent: 70,
    recurringAlert: false,
    lastUpdate: "Wet mix macadam laying 80% complete. Final bituminous asphalt layer scheduled this weekend."
  },
  {
    id: "COMM-2026-042",
    title: "Broken Children's Playground Equipment & Unlit Public Park",
    description: "Central Community Park swings are broken with jagged rusted metal edges. All perimeter high-mast floodlights are dead, causing anti-social gatherings after dark.",
    category: "Public Health & Safety",
    departmentName: "Municipal Horticulture & Parks Division",
    location: { 
      address: "District Park, Block E, Kalkaji Extension",
      lat: 28.5330,
      lng: 77.2370
    },
    affectedCount: 42,
    supporterCitizenIds: [],
    followersCitizenIds: [],
    status: "Investigating",
    progressPercent: 20,
    recurringAlert: false,
    lastUpdate: "Joint inspection by Junior Engineer Horticulture and Electrical Division completed."
  }
];

// Phase 2: Standard Ward 42 Civic Officers
const DEFAULT_OFFICERS = [
  {
    id: "OFF-DJB-042",
    name: "Er. Sunil Sharma",
    designation: "Senior Executive Engineer (Drainage & Water)",
    department: "Delhi Jal Board (Water & Sewage)",
    departmentId: "DEP-DJB",
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    phone: "+91 98112 01928",
    email: "sunil.sharma@djb.gov.in"
  },
  {
    id: "OFF-PWD-019",
    name: "Er. Rameshwar Meena",
    designation: "Chief Engineer (Roads & Infrastructure)",
    department: "Public Works Department (PWD)",
    departmentId: "DEP-PWD",
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    phone: "+91 98100 48291",
    email: "rameshwar.pwd@delhi.gov.in"
  },
  {
    id: "OFF-MCD-009",
    name: "Inspector Vinod Rawat",
    designation: "Sanitation & Public Health Inspector",
    department: "Municipal Solid Waste & Sanitation",
    departmentId: "DEP-MCD-SWM",
    ward: "Ward 42, Circle 9",
    phone: "+91 99581 20194",
    email: "vinod.rawat@mcd.gov.in"
  },
  {
    id: "OFF-BSES-042",
    name: "Junior Engineer Manoj Verma",
    designation: "Distribution & Lighting Engineer",
    department: "State Electricity Distribution Board",
    departmentId: "DEP-POWER",
    ward: "Ward 42 - Greater Kailash / Kalkaji",
    phone: "+91 98711 02948",
    email: "manoj.verma@bsesdelhi.com"
  }
];

export default function App() {
  const { addToast } = useToast();
  const { user, isAuthenticated, logout } = useAuth();

  // Path-based Client-Side Routing
  const getInitialPath = () => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname;
      return p || '/';
    }
    return '/';
  };
  const [currentPath, setCurrentPath] = useState(getInitialPath);

  // Navigate helper function
  const navigate = useCallback((path) => {
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', path);
      setCurrentPath(path);
      window.scrollTo(0, 0);
    }
  }, []);

  // Listen for browser forward/back buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle successful login
  const handleLoginSuccess = useCallback((loggedInUser) => {
    const role = loggedInUser?.role || 'citizen';
    if (role === 'admin') {
      setCurrentPortal('admin');
      navigate('/admin');
    } else if (role === 'officer') {
      setCurrentPortal('officer');
      navigate('/officer');
    } else {
      setCurrentPortal('citizen');
      navigate('/dashboard');
    }
  }, [navigate]);

  // Handle successful registration
  const handleRegisterSuccess = useCallback((registeredUser) => {
    setCurrentPortal('citizen');
    navigate('/dashboard');
  }, [navigate]);

  // Handle logout
  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
  }, [logout, navigate]);

  // Navigation & Localization
  const [activeTab, setActiveTab] = useState('overview');
  const [currentLang, setCurrentLang] = useState('en');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentPortal, setCurrentPortal] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname;
      if (p === '/admin') return 'admin';
      if (p === '/officer') return 'officer';
    }
    return 'citizen';
  }); // 'citizen' (default) | 'officer' | 'admin'
  const portalMode = currentPortal;
  const setPortalMode = setCurrentPortal;

  // Search & Filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Core Data
  const [stats, setStats] = useState(INITIAL_STATS);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [communityIssues, setCommunityIssues] = useState(INITIAL_COMMUNITY_ISSUES);
  const [emergencyReports, setEmergencyReports] = useState([]);

  // Selected Item for Detail / Tracking
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [receiptComplaint, setReceiptComplaint] = useState(null);

  // Confirmation Modal State
  const [modalState, setModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    isDanger: false,
    onConfirm: () => {}
  });

  // Multi-step Registration Wizard State (Steps 1, 2, 3)
  const [wizardStep, setWizardStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Water Supply & Drainage',
    departmentName: 'Delhi Jal Board (Water & Sewage)',
    departmentId: 'DEP-DJB',
    priority: 'Medium',
    landmark: '',
    address: 'Ward 42, Greater Kailash / Kalkaji, New Delhi',
    ward: 'Ward 42 - Greater Kailash / Kalkaji',
    latitude: 28.5355,
    longitude: 77.2410
  });

  // Photo & Media Upload State
  const [photoPreviews, setPhotoPreviews] = useState([]);

  // Live Geolocation State
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  // Voice Dictation State
  const [isListening, setIsListening] = useState(false);

  // AI Assistant Analysis State
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Emergency Form State
  const [emergencyData, setEmergencyData] = useState({
    category: 'Fallen Electric Pole / Exposed Live Wire',
    landmark: '',
    description: '',
    address: 'Near Ward 42 Main Junction, South Delhi',
    latitude: 28.5342,
    longitude: 77.2438
  });
  const [isSubmittingEmergency, setIsSubmittingEmergency] = useState(false);

  // AI Chat Assistant State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: currentLang === 'hi'
        ? "नमस्ते राजेश जी! मैं आपका स्मार्ट नागरिक सहायता एजेंट हूँ। आप मुझसे शिकायत दर्ज करने, दिल्ली राइट टू सर्विसेज एक्ट के SLA नियमों, या विभाग की जानकारी के बारे में पूछ सकते हैं।"
        : "Hello Rajesh! I am your Smart Grievance Civic AI Assistant. I can help guide you on filing complaints, explaining the Delhi Right to Citizen Services SLA deadlines, or finding the right municipal department."
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);

  // =========================================================================
  // PHASE 2: OFFICER PORTAL STATE & HANDLERS
  // =========================================================================
  // Note: portalMode / setPortalMode are synchronized with currentPortal above
  const [officerTab, setOfficerTab] = useState('overview'); // 'overview' | 'assigned' | 'atr' | 'sla'
  const [officersList, setOfficersList] = useState(DEFAULT_OFFICERS);
  const [currentOfficer, setCurrentOfficer] = useState(DEFAULT_OFFICERS[0]);
  const [officerStats, setOfficerStats] = useState({
    totalAssigned: 0,
    inProgress: 0,
    resolved: 0,
    nearingSla: 0,
    overdue: 0,
    escalated: 0,
    slaComplianceRate: 88,
    byCategory: {}
  });
  const [officerComplaints, setOfficerComplaints] = useState([]);
  const [officerNotifications, setOfficerNotifications] = useState([]);
  const [officerSearchTerm, setOfficerSearchTerm] = useState('');

  // Fetch or synchronize officer records and KPI metrics
  const loadOfficerData = useCallback(async (officer = currentOfficer) => {
    if (!officer) return;
    try {
      const officersRes = await fetchOfficers().catch(() => null);
      if (officersRes && Array.isArray(officersRes) && officersRes.length > 0) {
        setOfficersList(officersRes);
      }

      const statsRes = await fetchOfficerStats(officer.name, officer.departmentId).catch(() => null);
      if (statsRes) {
        setOfficerStats(statsRes);
      } else {
        // Fallback computation from complaints
        const assigned = complaints.filter(c => 
          (c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(officer.name.toLowerCase().split(' ')[1] || '')) ||
          (c.departmentId && c.departmentId === officer.departmentId) ||
          (c.departmentName && c.departmentName.toLowerCase().includes(officer.department.toLowerCase()))
        );
        const nearCount = assigned.filter(c => {
          if (c.status === 'Resolved' || !c.slaDeadline) return false;
          const diff = Math.round((new Date(c.slaDeadline).getTime() - Date.now()) / (1000 * 60 * 60));
          return diff >= 0 && diff <= 24;
        }).length;
        const overCount = assigned.filter(c => {
          if (c.status === 'Resolved' || !c.slaDeadline) return false;
          return new Date(c.slaDeadline).getTime() < Date.now();
        }).length;

        setOfficerStats({
          totalAssigned: assigned.length || complaints.length,
          inProgress: (assigned.length ? assigned : complaints).filter(c => c.status === 'In Progress').length,
          resolved: (assigned.length ? assigned : complaints).filter(c => c.status === 'Resolved').length,
          nearingSla: nearCount,
          overdue: overCount,
          escalated: (assigned.length ? assigned : complaints).filter(c => c.status === 'Escalated').length,
          slaComplianceRate: 88,
          byCategory: (assigned.length ? assigned : complaints).reduce((acc, c) => {
            acc[c.category] = (acc[c.category] || 0) + 1;
            return acc;
          }, {})
        });
      }

      const complaintsRes = await fetchOfficerComplaints({
        officerName: officer.name,
        departmentId: officer.departmentId,
        search: officerSearchTerm
      }).catch(() => null);

      if (complaintsRes && Array.isArray(complaintsRes) && complaintsRes.length > 0) {
        setOfficerComplaints(complaintsRes);
      } else {
        const assigned = complaints.filter(c => 
          (c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(officer.name.toLowerCase().split(' ')[1] || '')) ||
          (c.departmentId && c.departmentId === officer.departmentId) ||
          (c.departmentName && c.departmentName.toLowerCase().includes(officer.department.toLowerCase()))
        );
        setOfficerComplaints(assigned.length > 0 ? assigned : complaints);
      }

      const notifsRes = await fetchOfficerNotifications(officer.name).catch(() => null);
      if (notifsRes && Array.isArray(notifsRes)) {
        setOfficerNotifications(notifsRes);
      }
    } catch {
      // Graceful fallback
    }
  }, [currentOfficer, officerSearchTerm, complaints]);

  useEffect(() => {
    if (portalMode === 'officer') {
      loadOfficerData(currentOfficer);
    }
  }, [portalMode, currentOfficer, loadOfficerData]);

  // Officer Action Handlers
  const handleOfficerUpdateStatus = async (id, nextStatus, remarks) => {
    try {
      await updateComplaintStatus(id, {
        status: nextStatus,
        remarks: remarks || `Status advanced to ${nextStatus}`,
        officerName: currentOfficer?.name || 'Authorized Officer'
      });
      addToast(`Status updated to "${nextStatus}" for grievance #${id}`, 'success');

      const newEvent = {
        id: `TL-${Date.now()}`,
        title: `Status Changed to ${nextStatus}`,
        description: remarks || `Officer updated status to ${nextStatus}.`,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        actor: currentOfficer?.name || 'Officer',
        by: currentOfficer?.name || 'Officer',
        status: nextStatus
      };

      const updater = (prev) => prev.map(c => {
        if (c.id === id) {
          return {
            ...c,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
            timeline: [newEvent, ...(c.timeline || [])]
          };
        }
        return c;
      });

      setOfficerComplaints(updater);
      setComplaints(updater);
      if (selectedComplaint && selectedComplaint.id === id) {
        setSelectedComplaint(prev => ({
          ...prev,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
          timeline: [newEvent, ...(prev.timeline || [])]
        }));
      }

      loadOfficerData(currentOfficer);
    } catch (err) {
      addToast(err.message || 'Failed to update complaint status', 'error');
      throw err;
    }
  };

  const handleOfficerAddInvestigation = async (id, payload) => {
    try {
      await submitInvestigationLog(id, payload);
      addToast(payload.isInternal ? 'Confidential internal note saved' : 'Field investigation log added', 'success');

      const newEvent = {
        id: `TL-${Date.now()}`,
        title: payload.isInternal ? 'Internal Departmental Observation' : 'Field Inspection Logged',
        description: payload.remarks,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        actor: payload.officerName,
        by: payload.officerName,
        isInternal: payload.isInternal,
        photos: payload.sitePhotos
      };

      const updater = (prev) => prev.map(c => {
        if (c.id === id) {
          return {
            ...c,
            updatedAt: new Date().toISOString(),
            timeline: [newEvent, ...(c.timeline || [])]
          };
        }
        return c;
      });

      setOfficerComplaints(updater);
      setComplaints(updater);
      if (selectedComplaint && selectedComplaint.id === id) {
        setSelectedComplaint(prev => ({
          ...prev,
          updatedAt: new Date().toISOString(),
          timeline: [newEvent, ...(prev.timeline || [])]
        }));
      }
    } catch (err) {
      addToast(err.message || 'Failed to save investigation log', 'error');
      throw err;
    }
  };

  const handleOfficerSubmitATR = async (id, payload) => {
    try {
      await submitActionTakenReport(id, payload);
      addToast(`Action Taken Report submitted & Grievance #${id} resolved!`, 'success');

      const atrRecord = {
        summary: payload.summary,
        findings: payload.findings,
        resolutionDetails: payload.resolutionDetails,
        completionDate: payload.completionDate || new Date().toISOString().split('T')[0],
        additionalRemarks: payload.additionalRemarks,
        evidencePhotos: payload.evidencePhotos || [],
        officerName: payload.officerName,
        officerDesignation: payload.officerDesignation,
        department: payload.department
      };

      const newEvent = {
        id: `TL-ATR-${Date.now()}`,
        title: 'Action Taken Report (ATR) Submitted & Certified',
        description: `Official resolution recorded by ${payload.officerName}: ${payload.summary}`,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        actor: payload.officerName,
        by: payload.officerName,
        status: 'Resolved'
      };

      const updater = (prev) => prev.map(c => {
        if (c.id === id) {
          return {
            ...c,
            status: 'Resolved',
            atr: atrRecord,
            resolvedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            timeline: [newEvent, ...(c.timeline || [])]
          };
        }
        return c;
      });

      setOfficerComplaints(updater);
      setComplaints(updater);
      if (selectedComplaint && selectedComplaint.id === id) {
        setSelectedComplaint(prev => ({
          ...prev,
          status: 'Resolved',
          atr: atrRecord,
          resolvedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          timeline: [newEvent, ...(prev.timeline || [])]
        }));
      }

      loadOfficerData(currentOfficer);
    } catch (err) {
      addToast(err.message || 'Failed to submit ATR', 'error');
      throw err;
    }
  };

  // Synchronize stats & data on load
  const loadDashboardData = useCallback(async () => {
    try {
      const statsRes = await fetchStats().catch(() => null);
      if (statsRes) setStats(statsRes);

      const complaintsRes = await fetchComplaints({
        search: searchTerm,
        status: statusFilter,
        category: categoryFilter,
        sortBy
      }).catch(() => null);
      if (complaintsRes && Array.isArray(complaintsRes)) {
        setComplaints(complaintsRes);
      }

      const issuesRes = await fetchCommunityIssues().catch(() => null);
      if (issuesRes && Array.isArray(issuesRes)) {
        setCommunityIssues(issuesRes);
      }

      const emergencyRes = await fetchEmergencyReports().catch(() => null);
      if (emergencyRes && Array.isArray(emergencyRes)) {
        setEmergencyReports(emergencyRes);
      }
    } catch {
      // Graceful fallback to initial state
    }
  }, [searchTerm, statusFilter, categoryFilter, sortBy]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Recalculate local stats dynamically
  const liveStats = useMemo(() => {
    return {
      total: complaints.length,
      pending: complaints.filter(c => c.status === 'Pending').length,
      inProgress: complaints.filter(c => c.status === 'In Progress').length,
      resolved: complaints.filter(c => c.status === 'Resolved').length,
      reopened: complaints.filter(c => c.status === 'Reopened').length,
      escalated: complaints.filter(c => c.status === 'Escalated').length,
      awaitingVerification: complaints.filter(c => c.status === 'Awaiting Verification').length
    };
  }, [complaints]);

  // Filter complaints based on search and filters
  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => {
      const matchesSearch = !searchTerm || 
        c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.departmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.location?.landmark && c.location.landmark.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'All' || c.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    }).sort((a, b) => {
      if (sortBy === 'priority') {
        const rank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
        return (rank[b.priority] || 0) - (rank[a.priority] || 0);
      }
      if (sortBy === 'sla') {
        return new Date(a.slaDeadline || 0) - new Date(b.slaDeadline || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [complaints, searchTerm, statusFilter, categoryFilter, sortBy]);

  // Detect Potential Duplicate / Similar Complaints
  const detectedSimilarComplaints = useMemo(() => {
    if (!formData.title || formData.title.trim().length < 4) return [];
    const words = formData.title.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    if (!words.length) return [];

    return complaints.filter(c => {
      const text = `${c.title} ${c.description} ${c.category}`.toLowerCase();
      const matchCount = words.filter(w => text.includes(w)).length;
      return matchCount >= 2 || (matchCount >= 1 && c.category === formData.category);
    }).slice(0, 2);
  }, [formData.title, formData.category, complaints]);

  // Speech-to-Text Voice Dictation
  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addToast(
        currentLang === 'hi' 
          ? 'आपका ब्राउज़र वॉयस इनपुट का समर्थन नहीं करता है (Chrome/Edge अनुशंसित)' 
          : 'Speech recognition is not supported in this browser (Chrome/Edge recommended)', 
        'warning'
      );
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = currentLang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        addToast(
          currentLang === 'hi' 
            ? '🎙️ माइक सक्रिय: कृपया अपनी समस्या का विवरण बोलें...' 
            : '🎙️ Listening... Please speak your grievance description', 
          'info', 
          3500
        );
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setFormData(prev => {
          const updated = prev.description ? `${prev.description} ${transcript}` : transcript;
          handleAnalyzeText(updated);
          return { ...prev, description: updated };
        });
        setIsListening(false);
        addToast(
          currentLang === 'hi' ? 'वॉयस इनपुट सफलतापूर्वक दर्ज!' : 'Voice input captured and added to description!', 
          'success'
        );
      };

      recognition.onerror = () => {
        setIsListening(false);
        addToast('Could not capture speech input. Please type manually.', 'warning');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
      addToast('Speech recognition service unavailable', 'error');
    }
  };

  // Live GPS Auto-Detect
  const detectLiveGps = (targetForm = 'complaint') => {
    if (!navigator.geolocation) {
      addToast('Geolocation is not supported by your browser', 'warning');
      return;
    }

    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const formatted = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;
        
        if (targetForm === 'complaint') {
          setFormData(prev => ({
            ...prev,
            landmark: prev.landmark ? `${prev.landmark} [GPS: ${formatted}]` : `GPS: ${formatted} (Ward 42)`,
            latitude,
            longitude
          }));
        } else {
          setEmergencyData(prev => ({
            ...prev,
            landmark: `Emergency GPS: ${formatted} (Ward 42 Rapid Dispatch)`,
            latitude,
            longitude
          }));
        }
        setIsDetectingGps(false);
        addToast(`GPS Pin Dropped: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`, 'success');
      },
      () => {
        setIsDetectingGps(false);
        addToast('GPS access permission denied. Enter landmark manually.', 'warning');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Photo / Evidence Upload Handler
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const validFiles = files.filter(f => f.type.startsWith('image/'));
    if (validFiles.length < files.length) {
      addToast('Only image files (JPEG, PNG, WebP) are accepted as civic evidence', 'warning');
    }

    validFiles.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        addToast(`File ${file.name} exceeds 5MB size limit`, 'warning');
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setPhotoPreviews(prev => [...prev, uploadEvent.target.result]);
        addToast(`Photo evidence attached: ${file.name}`, 'info');
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhotoPreview = (index) => {
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // AI Completeness Analyzer triggered when filing description changes
  const handleAnalyzeText = async (desc) => {
    if (!desc || desc.length < 15) {
      setAiSuggestions(null);
      return;
    }
    setIsAnalyzingAi(true);
    try {
      const result = await analyzeComplaintWithAI(formData.title, desc).catch(() => null);
      if (result) {
        setAiSuggestions(result);
        if (result.detectedCategory) {
          setFormData(prev => ({
            ...prev,
            category: result.detectedCategory,
            departmentName: result.suggestedDepartment || prev.departmentName,
            departmentId: result.departmentId || prev.departmentId,
            priority: result.priority || prev.priority
          }));
        }
      }
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  // AI Enhance Description Action
  const handleEnhanceDescription = async () => {
    if (!formData.description) {
      addToast(currentLang === 'hi' ? 'कृपया पहले कुछ विवरण लिखें' : 'Please provide some initial notes first', 'warning');
      return;
    }
    setIsEnhancing(true);
    try {
      const enhanced = await enhanceDescriptionWithAI(formData.description, formData.category, formData.departmentName).catch(() => null);
      if (enhanced) {
        setFormData(prev => ({ ...prev, description: enhanced }));
        addToast(currentLang === 'hi' ? 'विवरण एआई द्वारा परिष्कृत किया गया!' : 'Description enhanced with official civic clarity!', 'success');
      }
    } finally {
      setIsEnhancing(false);
    }
  };

  // Submit New Complaint
  const handleCreateComplaint = async (e) => {
    if (e) e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      addToast(currentLang === 'hi' ? 'कृपया शीर्षक और विवरण दर्ज करें' : 'Title and description are required', 'error');
      setWizardStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      let created = null;
      try {
        const res = await submitComplaint({
          ...formData,
          photoUrls: photoPreviews,
          location: {
            landmark: formData.landmark || 'Near Ward 42 Area',
            address: formData.address,
            lat: formData.latitude,
            lng: formData.longitude
          }
        });
        if (res?.data) created = res.data;
      } catch {
        // Fallback local create
      }

      if (!created) {
        const newId = `GRV-2026-${complaints.length + 1052}`;
        created = {
          id: newId,
          citizenId: "CIT-88219",
          citizenName: "Rajesh Kumar",
          citizenPhone: "+91 98765 43210",
          citizenEmail: "rajesh.k@gmail.com",
          ...formData,
          assignedOfficer: "Pending Department Assignment",
          status: "Pending",
          createdAt: new Date().toISOString(),
          photoUrls: photoPreviews,
          slaDays: formData.priority === 'Critical' ? 1 : formData.priority === 'High' ? 3 : 5,
          slaDeadline: new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString(),
          location: {
            landmark: formData.landmark || 'Near Ward 42 Area',
            address: formData.address,
            lat: formData.latitude,
            lng: formData.longitude
          },
          timeline: [
            {
              id: `TL-${newId}-1`,
              title: "Complaint Registered via Smart Portal",
              description: `Citizen registered grievance "${formData.title}". Auto-triaged to ${formData.departmentName}.`,
              timestamp: new Date().toISOString(),
              actor: "Citizen"
            }
          ]
        };
      }

      setComplaints(prev => [created, ...prev]);
      addToast(
        currentLang === 'hi' 
          ? `शिकायत सफलतापूर्वक दर्ज! सन्दर्भ संख्या: ${created.id}`
          : `Grievance registered successfully! Ref: ${created.id}`,
        'success'
      );
      setReceiptComplaint(created);
      setActiveTab('overview');
      setWizardStep(1);
      setFormData({
        title: '',
        description: '',
        category: 'Water Supply & Drainage',
        departmentName: 'Delhi Jal Board (Water & Sewage)',
        departmentId: 'DEP-DJB',
        priority: 'Medium',
        landmark: '',
        address: 'Ward 42, Greater Kailash / Kalkaji, New Delhi',
        ward: 'Ward 42 - Greater Kailash / Kalkaji',
        latitude: 28.5355,
        longitude: 77.2410
      });
      setPhotoPreviews([]);
      setAiSuggestions(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Support Community Issue Toggle
  const handleToggleSupport = async (issueId) => {
    try {
      await toggleSupportIssue(issueId).catch(() => null);
      setCommunityIssues(prev => prev.map(issue => {
        if (issue.id === issueId) {
          const isSupported = issue.supporterCitizenIds?.includes('CIT-88219');
          const newSupporters = isSupported
            ? (issue.supporterCitizenIds || []).filter(id => id !== 'CIT-88219')
            : [...(issue.supporterCitizenIds || []), 'CIT-88219'];
          return {
            ...issue,
            supporterCitizenIds: newSupporters,
            affectedCount: isSupported ? Math.max(1, issue.affectedCount - 1) : issue.affectedCount + 1
          };
        }
        return issue;
      }));
      addToast(
        currentLang === 'hi'
          ? "कम्युनिटी समर्थन स्थिति अपडेट हो गई है!"
          : "Your support for this community grievance has been updated!",
        'success'
      );
    } catch {
      addToast("Failed to update support status", "error");
    }
  };

  // Follow Community Issue Toggle
  const handleToggleFollow = async (issueId) => {
    try {
      await toggleFollowIssue(issueId).catch(() => null);
      setCommunityIssues(prev => prev.map(issue => {
        if (issue.id === issueId) {
          const isFollowing = issue.followersCitizenIds?.includes('CIT-88219');
          const newFollowers = isFollowing
            ? (issue.followersCitizenIds || []).filter(id => id !== 'CIT-88219')
            : [...(issue.followersCitizenIds || []), 'CIT-88219'];
          return {
            ...issue,
            followersCitizenIds: newFollowers
          };
        }
        return issue;
      }));
      addToast(
        currentLang === 'hi'
          ? "आप इस वार्ड समस्या के अपडेट प्राप्त करेंगे"
          : "You will receive official milestone notifications for this issue",
        'info'
      );
    } catch {
      addToast("Failed to toggle follow status", "error");
    }
  };

  // Submit Emergency Civic Hazard
  const handleEmergencySubmit = async (e) => {
    e.preventDefault();
    if (!emergencyData.description.trim()) {
      addToast("Please describe the emergency hazard", "error");
      return;
    }

    setModalState({
      isOpen: true,
      title: "🚨 Confirm Emergency Civic Dispatch",
      message: "Are you sure you want to broadcast this critical emergency alert? Ward 42 Rapid Response Taskforce and Nodal Officers will be alerted immediately. If there is an imminent life-safety threat, please also dial 112 directly.",
      confirmLabel: "Dispatch Emergency Beacon",
      cancelLabel: "Review",
      isDanger: true,
      onConfirm: async () => {
        setModalState(prev => ({ ...prev, isOpen: false }));
        setIsSubmittingEmergency(true);
        try {
          let report = null;
          try {
            const res = await submitEmergencyReport(emergencyData);
            if (res?.data) report = res.data;
          } catch {}

          if (!report) {
            report = {
              id: `EMG-2026-${emergencyReports.length + 903}`,
              citizenId: "CIT-88219",
              citizenName: "Rajesh Kumar",
              category: emergencyData.category,
              description: emergencyData.description,
              location: { 
                address: emergencyData.address, 
                landmark: emergencyData.landmark,
                lat: emergencyData.latitude,
                lng: emergencyData.longitude
              },
              priority: "CRITICAL",
              status: "Dispatched",
              dispatchedUnit: "Ward 42 Rapid Response Civic Taskforce",
              officialNotice: "Emergency priority beacon broadcast to nodal authority. Feeder lines isolated.",
              createdAt: new Date().toISOString()
            };
          }

          setEmergencyReports(prev => [report, ...prev]);
          addToast("🚨 EMERGENCY DISPATCH BEACON BROADCAST! Response unit dispatched.", "error", 6000);
          setEmergencyData({
            category: 'Fallen Electric Pole / Exposed Live Wire',
            landmark: '',
            description: '',
            address: 'Near Ward 42 Main Junction, South Delhi',
            latitude: 28.5342,
            longitude: 77.2438
          });
        } finally {
          setIsSubmittingEmergency(false);
        }
      }
    });
  };

  // Send AI Chat Message
  const handleSendChat = async (e) => {
    e?.preventDefault();
    const query = chatInput.trim();
    if (!query) return;

    const userMsg = { id: Date.now(), sender: 'user', text: query };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatTyping(true);

    try {
      const res = await sendChatMessageToAI(query, currentLang, chatMessages).catch(() => null);
      const replyText = res?.reply || (
        currentLang === 'hi'
          ? "दिल्ली राइट टू सिटिजन सर्विसेज एक्ट के तहत सभी जल और स्वच्छता शिकायतों का समाधान 48 से 72 घंटों के भीतर अनिवार्य है। यदि समय सीमा पार हो जाती है, तो सिस्टम स्वतः चीफ इंजीनियर को शिकायत एस्केलेट करता है।"
          : "Under the Delhi Right to Citizen Services Act, standard civic grievances in Ward 42 are bound by strict SLAs (e.g. 2 days for sewage, 3 days for water, 5 days for potholes). Unresolved issues are automatically escalated to Level 1 nodal authorities."
      );

      setChatMessages(prev => [
        ...prev,
        { id: Date.now() + 1, sender: 'bot', text: replyText, suggestions: res?.suggestions }
      ]);
    } finally {
      setIsChatTyping(false);
    }
  };

  // Helper for Status Badge Styling
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Escalated':
        return 'bg-red-100 text-red-800 border-red-300 font-bold';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-200 font-semibold';
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200 font-semibold';
      case 'Awaiting Verification':
        return 'bg-purple-100 text-purple-800 border-purple-200 font-semibold';
      case 'Reopened':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-semibold';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200 font-medium';
    }
  };

  // Helper for Priority Badge Styling
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-600 text-white';
      case 'High':
        return 'bg-amber-500 text-white';
      case 'Medium':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-slate-500 text-white';
    }
  };

  // Route Switching
  if (currentPath === '/' || currentPath === '/home') {
    return <LandingPage onNavigate={navigate} />;
  }

  if (currentPath === '/login' || currentPath === '/signin') {
    return <LoginPage onNavigate={navigate} onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentPath === '/register' || currentPath === '/signup') {
    return <RegisterPage onNavigate={navigate} onRegisterSuccess={handleRegisterSuccess} />;
  }

  if (currentPath === '/forgot-password') {
    return <ForgotPasswordPage onNavigate={navigate} />;
  }

  if (currentPath === '/reset-password') {
    return <ResetPasswordPage onNavigate={navigate} />;
  }

  if (currentPortal === 'admin' || currentPath === '/admin') {
    return (
      <AdminDashboard
        onSwitchToCitizenPortal={() => {
          setCurrentPortal('citizen');
          navigate('/dashboard');
        }}
        onNavigateHome={() => navigate('/')}
        onLogout={handleLogout}
      />
    );
  }

  if (currentPortal === 'officer' || currentPath === '/officer') {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex flex-col font-sans">
        {/* 1. Official Officer Header */}
        <OfficerHeader
          currentOfficer={currentOfficer}
          officersList={officersList}
          onSelectOfficer={(off) => {
            setCurrentOfficer(off);
            loadOfficerData(off);
          }}
          onSwitchPortal={() => {
            setCurrentPortal('citizen');
            navigate('/dashboard');
          }}
          onNavigateHome={() => navigate('/')}
          onLogout={handleLogout}
          nearingSlaCount={officerStats.nearingSla || 0}
          notifications={officerNotifications}
          searchTerm={officerSearchTerm}
          onSearchChange={setOfficerSearchTerm}
          onSelectNav={(tab) => setOfficerTab(tab)}
        />

        {/* Mobile Top Navigation & Menu Toggle */}
        <div className="lg:hidden bg-[#0B2545] border-b border-blue-900 px-4 py-2.5 flex items-center justify-between text-white">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex items-center gap-2 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20"
          >
            <Menu className="w-4 h-4 text-white" />
            <span>Officer Navigation</span>
          </button>
          <span className="text-[11px] font-bold text-amber-300">
            {currentOfficer?.ward || 'Ward 42 Desk'}
          </span>
        </div>

        <div className="flex-1 flex max-w-7xl w-full mx-auto">
          {/* 2. Official Officer Sidebar */}
          <OfficerSidebar
            activeTab={officerTab}
            onSelectTab={setOfficerTab}
            currentOfficer={currentOfficer}
            stats={officerStats}
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
            onSwitchPortal={() => {
              setCurrentPortal('citizen');
              navigate('/dashboard');
            }}
          />

          {/* 3. Officer Dashboard Dynamic Main Area */}
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
            <OfficerDashboard
              currentOfficer={currentOfficer}
              stats={officerStats}
              complaints={officerComplaints}
              activeTab={officerTab}
              onSelectTab={setOfficerTab}
              onRefresh={() => loadOfficerData(currentOfficer)}
              onUpdateStatus={handleOfficerUpdateStatus}
              onAddInvestigation={handleOfficerAddInvestigation}
              onSubmitATR={handleOfficerSubmitATR}
              searchTerm={officerSearchTerm}
              onSearchChange={setOfficerSearchTerm}
            />
          </main>
        </div>

        {/* Confirmation Modal */}
        <ConfirmationModal
          isOpen={modalState.isOpen}
          title={modalState.title}
          message={modalState.message}
          confirmLabel={modalState.confirmLabel}
          cancelLabel={modalState.cancelLabel}
          isDanger={modalState.isDanger}
          onConfirm={modalState.onConfirm}
          onCancel={() => setModalState(prev => ({ ...prev, isOpen: false }))}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* 1. Official Civic Header */}
      <Header
        currentLang={currentLang}
        onToggleLang={() => setCurrentLang(prev => (prev === 'en' ? 'hi' : 'en'))}
        onSelectNav={(navId) => setActiveTab(navId)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSwitchPortal={() => {
          setCurrentPortal('officer');
          navigate('/officer');
        }}
        onSwitchToAdminPortal={() => {
          setCurrentPortal('admin');
          navigate('/admin');
        }}
        onNavigateHome={() => navigate('/')}
        onLogout={handleLogout}
      />

      {/* Mobile Top Navigation & Menu Toggle */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex items-center gap-2 text-xs font-semibold text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100"
        >
          <Menu className="w-4 h-4 text-[#0B2545]" />
          <span>{currentLang === 'hi' ? 'नागरिक मेनू' : 'Navigation Menu'}</span>
        </button>
        <button
          onClick={() => setCurrentPortal('admin')}
          className="flex items-center gap-1 text-[11px] font-bold text-white bg-[#0B2545] px-2.5 py-1 rounded-lg shadow-2xs"
          title="Switch to Admin & Nodal Officer Portal"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          <span>Admin Portal</span>
        </button>
      </div>

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* 2. Official Civic Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          currentLang={currentLang}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onSwitchPortal={() => setPortalMode('officer')}
        />

        {/* 3. Main Dynamic Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          
          {/* TAB 1: OVERVIEW & GRIEVANCES */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Citizen Welcome Banner */}
              <div className="bg-gradient-to-r from-[#0B2545] via-[#134074] to-[#1D4ED8] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                        {currentLang === 'hi' ? 'नागरिक शिकायत समाधान पोर्टल' : 'Citizen Grievance Redressal Portal'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/30 text-emerald-300 border border-emerald-400/30">
                        Tier 1 Verified
                      </span>
                    </div>
                    <h1 className="text-2xl font-extrabold tracking-tight">
                      {currentLang === 'hi' ? 'स्वागत है, राजेश कुमार' : 'Welcome back, Rajesh Kumar'}
                    </h1>
                    <p className="text-xs text-blue-100 mt-1 max-w-xl leading-relaxed">
                      {currentLang === 'hi'
                        ? 'वार्ड 42 (ग्रेटर कैलाश / कालकाजी) दिल्ली नागरिक सेवा गारंटी अधिनियम के तहत सुरक्षित है। आपकी शिकायतें रीयल-टाइम में ट्रैक की जा रही हैं।'
                        : 'Ward 42 (Greater Kailash / Kalkaji Circle). Complaints are monitored under mandatory Right to Citizen Services SLA regulations.'}
                    </p>
                  </div>

                  {/* Fast Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      onClick={() => {
                        setActiveTab('register');
                        setWizardStep(1);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-white text-[#0B2545] hover:bg-blue-50 font-bold text-xs rounded-xl shadow-xs transition transform hover:-translate-y-0.5"
                    >
                      <PlusCircle className="w-4 h-4 text-blue-700" />
                      <span>{currentLang === 'hi' ? 'नई शिकायत दर्ज करें' : 'Lodge New Grievance'}</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('emergency')}
                      className="flex items-center gap-1.5 px-3.5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                    >
                      <AlertOctagon className="w-4 h-4" />
                      <span>{currentLang === 'hi' ? 'आपातकाल 112' : 'Report Emergency'}</span>
                    </button>
                  </div>
                </div>

                {/* Subtle civic watermark */}
                <div className="absolute right-[-20px] bottom-[-20px] opacity-10 pointer-events-none text-white">
                  <ShieldCheck className="w-56 h-56" />
                </div>
              </div>

              {/* Dynamic KPI Statistics Bar */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {currentLang === 'hi' ? 'शिकायत आंकड़े एवं प्रगति' : 'Complaint Resolution Performance'}
                  </h2>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {currentLang === 'hi' ? 'क्लिक करके फ़िल्टर करें' : 'Click any metric to quick filter'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {/* Total */}
                  <button
                    onClick={() => setStatusFilter('All')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      statusFilter === 'All'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/20'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    <div className="text-[11px] font-semibold opacity-70">Total Filed</div>
                    <div className="text-2xl font-black mt-1">{liveStats.total}</div>
                    <div className="text-[10px] mt-1 opacity-80 flex items-center gap-1">
                      <FileText className="w-3 h-3" /> All Records
                    </div>
                  </button>

                  {/* In Progress */}
                  <button
                    onClick={() => setStatusFilter('In Progress')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      statusFilter === 'In Progress'
                        ? 'bg-blue-700 text-white border-blue-700 shadow-md ring-2 ring-blue-700/20'
                        : 'bg-white hover:bg-blue-50/50 border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-blue-600">In Progress</div>
                    <div className="text-2xl font-black mt-1 text-blue-900">{liveStats.inProgress}</div>
                    <div className="text-[10px] mt-1 text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-blue-600" /> Active Triage
                    </div>
                  </button>

                  {/* Escalated */}
                  <button
                    onClick={() => setStatusFilter('Escalated')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      statusFilter === 'Escalated'
                        ? 'bg-red-700 text-white border-red-700 shadow-md ring-2 ring-red-700/20'
                        : 'bg-white hover:bg-red-50/50 border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-red-600">SLA Escalated</div>
                    <div className="text-2xl font-black mt-1 text-red-900">{liveStats.escalated}</div>
                    <div className="text-[10px] mt-1 text-red-600 font-semibold flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> Nodal Alert
                    </div>
                  </button>

                  {/* Pending */}
                  <button
                    onClick={() => setStatusFilter('Pending')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      statusFilter === 'Pending'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-md ring-2 ring-amber-600/20'
                        : 'bg-white hover:bg-amber-50/50 border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-amber-600">Pending Review</div>
                    <div className="text-2xl font-black mt-1 text-amber-900">{liveStats.pending}</div>
                    <div className="text-[10px] mt-1 text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-amber-600" /> Auto-Routing
                    </div>
                  </button>

                  {/* Awaiting Verification */}
                  <button
                    onClick={() => setStatusFilter('Awaiting Verification')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      statusFilter === 'Awaiting Verification'
                        ? 'bg-purple-700 text-white border-purple-700 shadow-md ring-2 ring-purple-700/20'
                        : 'bg-white hover:bg-purple-50/50 border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-purple-600">Verify Action</div>
                    <div className="text-2xl font-black mt-1 text-purple-900">{liveStats.awaitingVerification}</div>
                    <div className="text-[10px] mt-1 text-slate-500 flex items-center gap-1">
                      <UserCheck className="w-3 h-3 text-purple-600" /> Citizen Check
                    </div>
                  </button>

                  {/* Resolved */}
                  <button
                    onClick={() => setStatusFilter('Resolved')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      statusFilter === 'Resolved'
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-md ring-2 ring-emerald-700/20'
                        : 'bg-white hover:bg-emerald-50/50 border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-emerald-600">Resolved</div>
                    <div className="text-2xl font-black mt-1 text-emerald-900">{liveStats.resolved}</div>
                    <div className="text-[10px] mt-1 text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Redressed
                    </div>
                  </button>
                </div>
              </div>

              {/* Filtering & Search Controls */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                    <Filter className="w-3.5 h-3.5 text-slate-400" /> Status:
                  </span>
                  {['All', 'In Progress', 'Escalated', 'Pending', 'Awaiting Verification', 'Resolved'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`text-xs px-2.5 py-1 rounded-lg font-medium transition ${
                        statusFilter === st
                          ? 'bg-[#0B2545] text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Category Selector */}
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-700"
                  >
                    <option value="All">All Departments & Categories</option>
                    <option value="Water Supply & Drainage">Water Supply & Drainage (DJB)</option>
                    <option value="Roads & Infrastructure">Roads & Infrastructure (PWD)</option>
                    <option value="Sanitation & Waste">Sanitation & Waste (MCD)</option>
                    <option value="Electricity & Power">Electricity & Power (SEDB)</option>
                    <option value="Traffic & Encroachment">Traffic & Encroachment</option>
                    <option value="Public Health & Safety">Public Health & Safety</option>
                  </select>

                  {/* Sort */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-700"
                  >
                    <option value="newest">Sort: Newest First</option>
                    <option value="priority">Sort: Highest Priority</option>
                    <option value="sla">Sort: SLA Urgency</option>
                  </select>

                  <button
                    onClick={loadDashboardData}
                    className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition"
                    title="Refresh data"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Complaints List / Cards */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-slate-900">
                    {currentLang === 'hi' ? 'हाल की शिकायतें' : 'Registered Civic Grievances'}
                    <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {filteredComplaints.length} Records
                    </span>
                  </div>
                </div>

                {filteredComplaints.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-2xs">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-800">No grievances found matching criteria</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Try resetting your search query or status filter to see all citizen complaints.
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('All');
                        setCategoryFilter('All');
                      }}
                      className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5">
                    {filteredComplaints.map((complaint) => {
                      const isEscalated = complaint.status === 'Escalated';
                      const isResolved = complaint.status === 'Resolved';

                      return (
                        <div
                          key={complaint.id}
                          className={`bg-white rounded-xl border p-4 sm:p-5 transition shadow-2xs hover:shadow-sm ${
                            isEscalated
                              ? 'border-red-200 bg-red-50/20'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1.5 flex-1 min-w-0">
                              
                              {/* Header Badges */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200">
                                  {complaint.id}
                                </span>

                                <span className={`text-[11px] px-2.5 py-0.5 rounded-full border ${getStatusBadge(complaint.status)}`}>
                                  {complaint.status}
                                </span>

                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getPriorityBadge(complaint.priority)}`}>
                                  {complaint.priority} Priority
                                </span>

                                <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                                  {complaint.category}
                                </span>
                              </div>

                              {/* Title */}
                              <h3 className="text-base font-bold text-slate-900 leading-snug">
                                {complaint.title}
                              </h3>

                              {/* Description Preview */}
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {complaint.description}
                              </p>

                              {/* Location & Officer metadata */}
                              <div className="pt-2 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-500">
                                <div className="flex items-center gap-1 font-medium text-slate-700">
                                  <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                  <span className="truncate">{complaint.location?.landmark || complaint.ward}</span>
                                </div>

                                <div className="flex items-center gap-1 font-medium text-slate-700">
                                  <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                  <span>{complaint.departmentName}</span>
                                </div>

                                <div className="flex items-center gap-1 font-medium text-slate-700">
                                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span>Filed: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>

                              {/* SLA Alert pill */}
                              {isEscalated && (
                                <div className="mt-2 p-2.5 bg-red-100/80 border border-red-200 rounded-lg text-xs text-red-900 flex items-start gap-2">
                                  <ShieldAlert className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                                  <div>
                                    <span className="font-bold">Automated Level-1 SLA Escalation Active: </span>
                                    <span>{complaint.escalationReason || 'SLA breached without resolution. Alert sent to Chief Engineer & Nodal Officer.'}</span>
                                  </div>
                                </div>
                              )}

                              {complaint.status === 'Awaiting Verification' && (
                                <div className="mt-2 p-2.5 bg-purple-50 border border-purple-200 rounded-lg text-xs text-purple-900 flex items-center justify-between">
                                  <span className="font-medium">Officer reported work completed. Please verify night illumination or site condition.</span>
                                  <button
                                    onClick={() => {
                                      setModalState({
                                        isOpen: true,
                                        title: "Confirm Grievance Resolution",
                                        message: `Are you satisfied with the work done by the department on ${complaint.id}? Confirming will mark this complaint as Resolved.`,
                                        confirmLabel: "Mark Resolved",
                                        cancelLabel: "Not Yet",
                                        isDanger: false,
                                        onConfirm: () => {
                                          setModalState(prev => ({ ...prev, isOpen: false }));
                                          setComplaints(prev => prev.map(c => c.id === complaint.id ? { ...c, status: 'Resolved' } : c));
                                          addToast("Grievance verified and marked Resolved!", "success");
                                        }
                                      });
                                    }}
                                    className="px-3 py-1 bg-purple-700 hover:bg-purple-800 text-white font-bold text-[11px] rounded-md transition shrink-0 ml-2"
                                  >
                                    Verify & Close
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Actions Right Column */}
                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                              <button
                                onClick={() => setSelectedComplaint(complaint)}
                                className="px-3.5 py-1.5 bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-bold rounded-lg transition shadow-2xs flex items-center gap-1.5"
                              >
                                <span>Track & Timeline</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => setReceiptComplaint(complaint)}
                                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition flex items-center gap-1"
                                title="Print Official Receipt"
                              >
                                <Printer className="w-3.5 h-3.5 text-slate-600" />
                                <span>Receipt</span>
                              </button>

                              {isResolved && (
                                <button
                                  onClick={() => {
                                    setModalState({
                                      isOpen: true,
                                      title: "Reopen Grievance",
                                      message: `Has the issue re-occurred or was it resolved unsatisfactorily for ${complaint.id}? Reopening will alert the nodal officer immediately.`,
                                      confirmLabel: "Reopen Grievance",
                                      cancelLabel: "Cancel",
                                      isDanger: true,
                                      onConfirm: () => {
                                        setModalState(prev => ({ ...prev, isOpen: false }));
                                        setComplaints(prev => prev.map(c => c.id === complaint.id ? { ...c, status: 'Reopened' } : c));
                                        addToast("Grievance reopened. Priority escalated.", "warning");
                                      }
                                    });
                                  }}
                                  className="text-[11px] text-amber-700 font-semibold hover:underline"
                                >
                                  Reopen Issue
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Citizen Charter & SLA Policy Banner */}
              <div className="bg-blue-50 border border-blue-200/80 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-blue-600 text-white rounded-lg shrink-0 mt-0.5">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-blue-950 uppercase tracking-wide">
                      Delhi Right to Citizen Services Guarantee
                    </h4>
                    <p className="text-xs text-blue-800/90 mt-0.5 leading-relaxed">
                      Every complaint is governed by legally mandated redressal deadlines. In case of non-resolution, automatic Level-1 escalation informs Nodal Authorities for departmental accountability.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('ai-assistant')}
                  className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg transition shrink-0 whitespace-nowrap"
                >
                  Consult AI on SLA Rules
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: REGISTER NEW COMPLAINT (MULTI-STEP SMART WIZARD) */}
          {activeTab === 'register' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Phase 1 AI-Assisted Civic Registration Wizard</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {currentLang === 'hi' ? 'नई नागरिक शिकायत दर्ज करें' : 'Lodge New Civic Complaint'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {currentLang === 'hi'
                    ? '3-चरणीय स्मार्ट फॉर्म: समस्या का विवरण, जीपीएस व फोटो साक्ष्य, एवं पूर्वावलोकन।'
                    : '3-Step Smart Civic Wizard: Detail problem with AI Completeness, attach live GPS & photo evidence, review and confirm.'}
                </p>

                {/* Step Progress Stepper Bar */}
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setWizardStep(1)}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-bold transition text-left ${
                      wizardStep === 1
                        ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                      wizardStep === 1 ? 'bg-white text-[#0B2545]' : 'bg-slate-100 text-slate-600'
                    }`}>1</span>
                    <span className="truncate">1. Problem & AI Triage</span>
                  </button>

                  <button
                    onClick={() => {
                      if (!formData.title.trim() || !formData.description.trim()) {
                        addToast('Please fill in title and description first', 'warning');
                        return;
                      }
                      setWizardStep(2);
                    }}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-bold transition text-left ${
                      wizardStep === 2
                        ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                      wizardStep === 2 ? 'bg-white text-[#0B2545]' : 'bg-slate-100 text-slate-600'
                    }`}>2</span>
                    <span className="truncate">2. Location & Media</span>
                  </button>

                  <button
                    onClick={() => {
                      if (!formData.title.trim() || !formData.description.trim()) {
                        addToast('Please complete previous steps first', 'warning');
                        return;
                      }
                      setWizardStep(3);
                    }}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-bold transition text-left ${
                      wizardStep === 3
                        ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                      wizardStep === 3 ? 'bg-white text-[#0B2545]' : 'bg-slate-100 text-slate-600'
                    }`}>3</span>
                    <span className="truncate">3. Review & Submit</span>
                  </button>
                </div>
              </div>

              {/* STEP 1: GRIEVANCE DETAILS & AI TRIAGE */}
              {wizardStep === 1 && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                  {/* Title */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Grievance Subject / Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. Severe water contamination or broken sewer pipe"
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                    />
                  </div>

                  {/* Description with Voice Dictation & Live AI Completeness Assistant */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-800">
                        Detailed Description <span className="text-red-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {/* Speech-to-Text Button */}
                        <button
                          type="button"
                          onClick={toggleVoiceInput}
                          className={`text-[11px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-md border transition ${
                            isListening
                              ? 'bg-red-500 text-white border-red-600 animate-pulse'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                          }`}
                          title="Click to dictate complaint via Speech-to-Text"
                        >
                          {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-blue-600" />}
                          <span>{isListening ? 'Listening...' : 'Voice Dictate'}</span>
                        </button>

                        {/* AI Enhance Button */}
                        <button
                          type="button"
                          disabled={isEnhancing}
                          onClick={handleEnhanceDescription}
                          className="text-[11px] font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200 disabled:opacity-50"
                        >
                          <Sparkles className="w-3 h-3 text-blue-600" />
                          {isEnhancing ? 'Enhancing...' : 'Enhance with AI'}
                        </button>
                      </div>
                    </div>
                    <textarea
                      required
                      rows={4}
                      value={formData.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData(prev => ({ ...prev, description: val }));
                        handleAnalyzeText(val);
                      }}
                      placeholder="Describe the problem in detail: what occurred, how long it has persisted, exact symptoms..."
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 leading-relaxed font-medium"
                    />

                    {/* AI Completeness Feedback Box */}
                    {aiSuggestions && (
                      <div className="mt-3 p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-blue-900 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                            AI Completeness Score: {aiSuggestions.completenessScore}%
                          </span>
                          <span className="text-[11px] font-semibold text-blue-700 bg-white px-2 py-0.5 rounded-full border border-blue-200">
                            Auto-Detected: {aiSuggestions.detectedCategory}
                          </span>
                        </div>
                        
                        <div className="w-full bg-blue-200/50 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-blue-600 h-full rounded-full transition-all duration-300"
                            style={{ width: `${aiSuggestions.completenessScore}%` }}
                          />
                        </div>

                        {aiSuggestions.missingItems && aiSuggestions.missingItems.length > 0 && (
                          <div className="text-[11px] text-blue-900">
                            <strong className="font-bold">Tips to Accelerate SLA Redressal: </strong>
                            {aiSuggestions.missingItems.join(', ')}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Category & Department */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Civic Category & Assigned Department
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-700"
                      >
                        <option value="Water Supply & Drainage">Water Supply & Drainage (DJB)</option>
                        <option value="Roads & Infrastructure">Roads & Infrastructure (PWD)</option>
                        <option value="Sanitation & Waste">Sanitation & Waste (MCD)</option>
                        <option value="Electricity & Power">Electricity & Power (SEDB)</option>
                        <option value="Traffic & Encroachment">Traffic & Encroachment</option>
                        <option value="Public Health & Safety">Public Health & Safety</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Priority Level & Mandatory SLA Commitment
                      </label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium text-slate-700"
                      >
                        <option value="Critical">Critical (24 Hours SLA)</option>
                        <option value="High">High (3 Days SLA)</option>
                        <option value="Medium">Medium (5 Days SLA)</option>
                        <option value="Low">Low (7 Days SLA)</option>
                      </select>
                    </div>
                  </div>

                  {/* Wizard Step 1 Navigation */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveTab('overview')}
                      className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!formData.title.trim() || !formData.description.trim()) {
                          addToast('Please enter title and description before proceeding', 'error');
                          return;
                        }
                        setWizardStep(2);
                      }}
                      className="px-6 py-2.5 bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2"
                    >
                      <span>Proceed to Location & Evidence</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: LOCATION & EVIDENCE MEDIA UPLOAD */}
              {wizardStep === 2 && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">
                      Step 2: Geographic Pin & Photographic Evidence
                    </h3>
                    <button
                      type="button"
                      disabled={isDetectingGps}
                      onClick={() => detectLiveGps('complaint')}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl border border-blue-200 transition flex items-center gap-1.5"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{isDetectingGps ? 'Locating...' : 'Detect My Live GPS'}</span>
                    </button>
                  </div>

                  {/* Landmark & Jurisdiction */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Specific Landmark or Street / House Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.landmark}
                        onChange={(e) => setFormData(prev => ({ ...prev, landmark: e.target.value }))}
                        placeholder="e.g. Near Mother Dairy Booth, Opp House 42-B"
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1.5">
                        Civic Jurisdiction (Ward & Circle)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={formData.ward}
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-xl font-medium cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Evidence Upload Section */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Upload Site Photographic Evidence (Optional)
                    </label>
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center bg-slate-50/50 hover:bg-slate-50 transition">
                      <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <div className="text-xs font-bold text-slate-700">Drag & drop photos or click to browse</div>
                      <p className="text-[11px] text-slate-400 mt-0.5">JPEG, PNG or WebP up to 5MB each</p>
                      
                      <label className="mt-3 inline-block px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer shadow-2xs transition">
                        Select Photos from Device
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Previews Grid */}
                    {photoPreviews.length > 0 && (
                      <div className="mt-3">
                        <div className="text-xs font-bold text-slate-700 mb-2">Attached Evidence ({photoPreviews.length})</div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {photoPreviews.map((preview, idx) => (
                            <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 shadow-2xs group">
                              <img src={preview} alt="Evidence" className="w-full h-24 object-cover" />
                              <button
                                type="button"
                                onClick={() => removePhotoPreview(idx)}
                                className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-80 hover:opacity-100 transition shadow-xs"
                                title="Remove photo"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Wizard Step 2 Navigation */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setWizardStep(1)}
                      className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Details</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setWizardStep(3)}
                      className="px-6 py-2.5 bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2"
                    >
                      <span>Review & Check Duplicates</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW, DUPLICATE DETECTOR & FINAL CONFIRMATION */}
              {wizardStep === 3 && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 animate-fade-in">
                  <h3 className="text-sm font-bold text-slate-900">
                    Step 3: Review Grievance & Pre-submission Validation
                  </h3>

                  {/* Similar Complaint / Duplicate Detector Warning */}
                  {detectedSimilarComplaints.length > 0 && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs space-y-2">
                      <div className="flex items-center gap-2 font-bold text-amber-900">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Potential Similar Grievances Detected in Ward 42</span>
                      </div>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        We noticed similar complaints already filed in your ward. You can review them to avoid duplicate tracking or proceed with your official individual filing.
                      </p>
                      <div className="space-y-1.5 pt-1">
                        {detectedSimilarComplaints.map(sc => (
                          <div key={sc.id} className="p-2.5 bg-white rounded-xl border border-amber-200/80 flex items-center justify-between">
                            <div>
                              <span className="font-mono font-bold text-[10px] text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded mr-1.5">{sc.id}</span>
                              <span className="font-bold text-slate-800">{sc.title}</span>
                              <span className="text-[10px] ml-2 text-slate-500">({sc.status})</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedComplaint(sc)}
                              className="text-[11px] text-blue-700 font-bold hover:underline shrink-0 ml-2"
                            >
                              Inspect
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Summary Card */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs">
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-500">Subject:</span>
                      <strong className="text-slate-900">{formData.title}</strong>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-500">Category & Department:</span>
                      <span className="font-semibold text-slate-900">{formData.category} ({formData.departmentName})</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-500">Priority & SLA:</span>
                      <span className="font-bold text-blue-700">{formData.priority} Priority ({formData.priority === 'Critical' ? '24 Hours' : '3-5 Days'} SLA)</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-500">Landmark & Jurisdiction:</span>
                      <span>{formData.landmark || 'Ward 42, South Delhi'}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-2">
                      <span className="text-slate-500">Evidence Attached:</span>
                      <span>{photoPreviews.length} Photo(s)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block mb-1">Description:</span>
                      <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed font-medium">
                        {formData.description}
                      </p>
                    </div>
                  </div>

                  {/* Wizard Step 3 Navigation */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setWizardStep(2)}
                      className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Location & Media</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleCreateComplaint}
                      className="px-6 py-2.5 bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-2"
                    >
                      {isSubmitting ? 'Registering Grievance...' : 'Confirm & Submit Grievance'}
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COMMUNITY ISSUES & WARD MAP */}
          {activeTab === 'community' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
                    <Users2 className="w-3.5 h-3.5" />
                    <span>Ward 42 Neighborhood Clusters & Geo-Map</span>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    {currentLang === 'hi' ? 'सामूहिक वार्ड समस्याएं' : 'Join Existing Community Issues'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 max-w-xl">
                    Instead of submitting duplicate complaints, add your voice with <strong>"I am also affected"</strong> to raise collective priority for major ward-level issues.
                  </p>
                </div>

                <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold shrink-0">
                  3 Active Neighborhood Clusters
                </div>
              </div>

              {/* Interactive Ward 42 Geographic Map */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <MapIcon className="w-4 h-4 text-blue-600" />
                    <span>Ward 42 Interactive Cluster Map</span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">Click markers to view cluster progress</span>
                </div>
                <CommunityMap issues={communityIssues} />
              </div>

              {/* Community Issues Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {communityIssues.map((issue) => {
                  const isSupported = issue.supporterCitizenIds?.includes('CIT-88219');
                  const isFollowing = issue.followersCitizenIds?.includes('CIT-88219');

                  return (
                    <div
                      key={issue.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between hover:shadow-sm transition"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {issue.id}
                          </span>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            {issue.status}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 leading-snug">
                          {issue.title}
                        </h3>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {issue.description}
                        </p>

                        <div className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{issue.location.address}</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1 pt-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-600">Resolution Progress</span>
                            <span className="font-bold text-blue-700">{issue.progressPercent}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-600 h-full rounded-full transition-all duration-300"
                              style={{ width: `${issue.progressPercent}%` }}
                            />
                          </div>
                        </div>

                        {/* Official Engineer Update */}
                        {issue.lastUpdate && (
                          <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-700 leading-relaxed">
                            <strong className="text-slate-900">Latest Action: </strong>
                            {issue.lastUpdate}
                          </div>
                        )}
                      </div>

                      {/* Supporter Counters & Buttons */}
                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                          <Users2 className="w-4 h-4 text-emerald-600" />
                          <span>{issue.affectedCount} Affected</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleFollow(issue.id)}
                            className={`p-1.5 rounded-lg border text-xs font-semibold transition ${
                              isFollowing
                                ? 'bg-blue-50 border-blue-300 text-blue-700'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                            title="Follow Milestone Updates"
                          >
                            <Bell className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleToggleSupport(issue.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                              isSupported
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>{isSupported ? 'Supported' : 'I am also affected'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: EMERGENCY REPORTING */}
          {activeTab === 'emergency' && (
            <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
              {/* Emergency Hotline Guidance Banner */}
              <div className="bg-red-500/10 border-2 border-red-500 rounded-2xl p-5 text-red-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-3 bg-red-600 text-white rounded-xl shrink-0 mt-0.5">
                    <AlertOctagon className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-red-900 uppercase tracking-tight">
                      Life Safety & Urgent Civic Hazard Channel
                    </h3>
                    <p className="text-xs text-red-800 mt-1 leading-relaxed">
                      For immediate life-threatening incidents, fire, or severe physical collapse, call <strong>112 directly</strong> immediately.
                    </p>
                  </div>
                </div>

                <a
                  href="tel:112"
                  className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call 112 Now</span>
                </a>
              </div>

              {/* Emergency Dispatch Form */}
              <form onSubmit={handleEmergencySubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Broadcast Urgent Hazard Beacon to Ward 42 Rapid Response
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Emergency reports immediately page the municipal disaster control room and the on-duty engineer.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isDetectingGps}
                    onClick={() => detectLiveGps('emergency')}
                    className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-xl border border-red-200 transition flex items-center gap-1 shrink-0 ml-2"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isDetectingGps ? 'Locating...' : 'GPS Auto-Detect'}</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Select Emergency Hazard Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={emergencyData.category}
                    onChange={(e) => setEmergencyData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 font-bold text-red-900"
                  >
                    <option value="Fallen Electric Pole / Exposed Live Wire">Fallen Electric Pole / Exposed Live 11kV Wire</option>
                    <option value="Road Cave-in / Deep Sinkhole">Road Cave-in / Deep Arterial Sinkhole</option>
                    <option value="High Pressure Water Main Burst">High Pressure Water Main Trunk Burst</option>
                    <option value="Hazardous Gas / Chemical Sewer Gas Leak">Hazardous Gas / Toxic Sewer Gas Leak</option>
                    <option value="Collapsing Boundary Wall or Civic Structure">Collapsing Boundary Wall or Civic Structure</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Exact Location & Landmark <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={emergencyData.landmark}
                    onChange={(e) => setEmergencyData(prev => ({ ...prev, landmark: e.target.value }))}
                    placeholder="e.g. In front of Hansraj Marg Gate 4, next to transformer"
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Describe Immediate Threat & Condition <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={emergencyData.description}
                    onChange={(e) => setEmergencyData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Detail the hazard: are pedestrians at risk, are sparks flying, is water entering homes..."
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 leading-relaxed font-medium"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmittingEmergency}
                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2"
                  >
                    <Flame className="w-4 h-4" />
                    <span>{isSubmittingEmergency ? 'Transmitting Beacon...' : 'Broadcast Emergency Civic Alert'}</span>
                  </button>
                </div>
              </form>

              {/* Active Emergency Reports */}
              {emergencyReports.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Recent Ward Emergency Alerts
                  </h4>
                  {emergencyReports.map((r) => (
                    <div key={r.id} className="bg-red-50/40 border border-red-200 rounded-xl p-4 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-red-900">{r.id}</span>
                        <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                          {r.status}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">{r.category}</div>
                      <p className="text-slate-600 text-[11px]">{r.description}</p>
                      <div className="text-[11px] text-red-800 font-semibold pt-1">
                        Dispatched Unit: {r.dispatchedUnit}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: AI CIVIC ASSISTANT */}
          {activeTab === 'ai-assistant' && (
            <div className="max-w-3xl mx-auto space-y-4 animate-fade-in">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-700 uppercase tracking-wider mb-1">
                    <Bot className="w-4 h-4" />
                    <span>Bilingual Civic Intelligence Agent</span>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    {currentLang === 'hi' ? 'नागरिक एआई सहायक से पूछें' : 'Ask Civic AI Assistant'}
                  </h2>
                </div>
                
                {/* Engine Mode Status Badge */}
                <div className="flex items-center gap-2">
                  <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Deterministic Civic Engine (Online)</span>
                  </div>
                </div>
              </div>

              {/* Prompt Suggestions */}
              <div className="flex flex-wrap gap-2">
                {[
                  "What is the maximum SLA for sewage overflow in Ward 42?",
                  "How does the Level-1 SLA Escalation work?",
                  "How to report an emergency high-voltage wire hazard?",
                  "शिकायत का स्टेटस और टाइमलाइन कैसे चेक करें?"
                ].map((sugg, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setChatInput(sugg);
                    }}
                    className="text-[11px] bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition shadow-2xs font-medium text-left"
                  >
                    {sugg}
                  </button>
                ))}
              </div>

              {/* Chat Container */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[480px] overflow-hidden">
                <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs ${
                          msg.sender === 'user'
                            ? 'bg-[#0B2545] text-white rounded-br-xs'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                        }`}
                      >
                        <div className="font-semibold text-[10px] mb-1 opacity-70">
                          {msg.sender === 'user' ? 'Rajesh Kumar (Citizen)' : 'Smart Grievance AI'}
                        </div>
                        <p className="whitespace-pre-line">{msg.text}</p>
                      </div>
                    </div>
                  ))}

                  {isChatTyping && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-slate-200 rounded-2xl p-3 text-xs text-slate-500 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce"></span>
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce delay-100"></span>
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce delay-200"></span>
                        <span className="text-[11px] ml-1">Consulting Delhi Civic Charters...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Bar */}
                <form onSubmit={handleSendChat} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={currentLang === 'hi' ? "अपना नागरिक सवाल यहाँ लिखें..." : "Ask any question about your complaints or civic rights..."}
                    className="flex-1 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isChatTyping}
                    className="p-2.5 bg-[#0B2545] hover:bg-[#134074] text-white rounded-xl transition disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* 4. Complaint Detail & Timeline Modal / Drawer */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold bg-white/20 px-2 py-0.5 rounded text-blue-200">
                    {selectedComplaint.id}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadge(selectedComplaint.status)}`}>
                    {selectedComplaint.status}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {selectedComplaint.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5">
              
              {/* Core Information Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Department & Officer</div>
                  <div className="font-bold text-slate-900">{selectedComplaint.departmentName}</div>
                  <div className="text-slate-600">{selectedComplaint.assignedOfficer}</div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400">SLA Commitment & Deadline</div>
                  <div className="font-bold text-blue-900">{selectedComplaint.slaDays} Working Days</div>
                  <div className="text-slate-600 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    Deadline: {new Date(selectedComplaint.slaDeadline).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Citizen Grievance Brief
                </h4>
                <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed">
                  {selectedComplaint.description}
                </p>
              </div>

              {/* Location Landmark */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  GPS Location & Landmark
                </h4>
                <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{selectedComplaint.location?.landmark || selectedComplaint.ward}</span>
                </div>
              </div>

              {/* Photos */}
              {selectedComplaint.photoUrls && selectedComplaint.photoUrls.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Site Photographic Evidence
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedComplaint.photoUrls.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt="Evidence"
                        className="w-full h-36 object-cover rounded-xl border border-slate-200 shadow-2xs"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Official Action Taken Report (ATR) Card */}
              {selectedComplaint.atr && (
                <div className="p-4 bg-emerald-50/80 border-2 border-emerald-300 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                        <FileCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                          Official Action Taken Report (ATR)
                        </h4>
                        <p className="text-[11px] text-emerald-700">Signed & certified by Field Investigation Officer</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded">
                      {selectedComplaint.atr.completionDate}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Action Summary:</span>
                      <p className="text-slate-800 bg-white p-2.5 rounded-lg border border-emerald-200 mt-0.5 leading-relaxed">
                        {selectedComplaint.atr.summary}
                      </p>
                    </div>

                    {selectedComplaint.atr.resolutionDetails && (
                      <div>
                        <span className="font-bold text-slate-700">Remedial Work Executed:</span>
                        <p className="text-slate-800 bg-white p-2.5 rounded-lg border border-emerald-200 mt-0.5 leading-relaxed">
                          {selectedComplaint.atr.resolutionDetails}
                        </p>
                      </div>
                    )}

                    {selectedComplaint.atr.evidencePhotos && selectedComplaint.atr.evidencePhotos.length > 0 && (
                      <div>
                        <span className="font-bold text-slate-700">Field Resolution Evidence:</span>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          {selectedComplaint.atr.evidencePhotos.map((url, i) => (
                            <img key={i} src={url} alt="ATR Evidence" className="w-full h-24 object-cover rounded-lg border border-emerald-200" />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-[11px] text-emerald-900 font-medium">
                      <span>Signing Officer: <strong>{selectedComplaint.atr.officerName}</strong> ({selectedComplaint.atr.officerDesignation})</span>
                      <span className="text-emerald-700 font-bold">✓ Redressal Verified</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Official Timeline Audit */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Official Audit Trail & Action History
                </h4>
                <div className="border-l-2 border-blue-600 pl-4 space-y-4 ml-2">
                  {(selectedComplaint.timeline || [
                    {
                      id: '1',
                      title: 'Complaint Registered',
                      description: 'Citizen logged grievance via portal.',
                      timestamp: selectedComplaint.createdAt,
                      actor: 'Citizen'
                    }
                  ])
                    .filter(t => !t.isInternal) // Keep confidential internal officer notes hidden from citizens
                    .map((t, idx) => (
                    <div key={idx} className="relative">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white" />
                      <div className="text-xs font-bold text-slate-900">{t.title}</div>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{t.description}</p>
                      <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2">
                        <span>{new Date(t.timestamp).toLocaleString()}</span>
                        <span>•</span>
                        <span className="font-semibold text-blue-800">{t.actor}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => {
                  setReceiptComplaint(selectedComplaint);
                  setSelectedComplaint(null);
                }}
                className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-2xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Receipt</span>
              </button>

              <button
                onClick={() => setSelectedComplaint(null)}
                className="px-4 py-2 bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-bold rounded-xl transition shadow-2xs"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 5. Official Printable Receipt Modal & DOM Container */}
      {receiptComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in no-print">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden">
            
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-[#0B2545]" />
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0B2545]">GOVERNMENT OF NCT</h3>
                    <p className="text-[10px] text-slate-500 font-semibold">Smart Grievance Civic Redressal Acknowledgement</p>
                  </div>
                </div>
                <button onClick={() => setReceiptComplaint(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Official Grievance ID:</span>
                  <strong className="font-mono text-slate-900">{receiptComplaint.id}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Registration Date:</span>
                  <span>{new Date(receiptComplaint.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Citizen Name:</span>
                  <span>{receiptComplaint.citizenName || 'Rajesh Kumar'} (CIT-88219)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Jurisdiction:</span>
                  <span>Ward 42, South Delhi</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-semibold text-slate-900">{receiptComplaint.departmentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mandatory SLA:</span>
                  <span className="font-bold text-blue-700">{receiptComplaint.slaDays} Working Days</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-600 italic">
                "This is an official computer-generated receipt issued pursuant to the Right to Citizen Services Act. Keep this reference ID for tracking and escalation."
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setReceiptComplaint(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-[#0B2545] hover:bg-[#134074] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Document</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Printable Receipt DOM structure target for @media print (from index.css) */}
      <div id="printable-receipt" className="hidden">
        {receiptComplaint && (
          <div style={{ fontFamily: 'sans-serif', padding: '24px' }}>
            <h1 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 4px 0' }}>GOVERNMENT OF NCT – SMART GRIEVANCE PORTAL</h1>
            <h2 style={{ fontSize: '14px', color: '#555', margin: '0 0 16px 0' }}>Official Citizen Grievance Acknowledgement Receipt</h2>
            <hr style={{ margin: '16px 0' }} />
            <p><strong>Grievance Reference Number:</strong> {receiptComplaint.id}</p>
            <p><strong>Citizen ID:</strong> CIT-88219 (Rajesh Kumar)</p>
            <p><strong>Date & Time of Filing:</strong> {new Date(receiptComplaint.createdAt).toLocaleString()}</p>
            <p><strong>Category:</strong> {receiptComplaint.category}</p>
            <p><strong>Assigned Department:</strong> {receiptComplaint.departmentName}</p>
            <p><strong>Ward / Jurisdiction:</strong> Ward 42, Greater Kailash / Kalkaji Circle</p>
            <p><strong>Subject:</strong> {receiptComplaint.title}</p>
            <p><strong>Description:</strong> {receiptComplaint.description}</p>
            <p><strong>Mandatory SLA Days:</strong> {receiptComplaint.slaDays} Days</p>
            <p><strong>Assigned Officer:</strong> {receiptComplaint.assignedOfficer}</p>
            <hr style={{ margin: '20px 0' }} />
            <p style={{ fontSize: '11px', color: '#777' }}>
              Valid under the Delhi Right to Citizen Services Act. SLA escalation activates automatically upon deadline expiration.
            </p>
          </div>
        )}
      </div>

      {/* 6. Confirmation Modal */}
      <ConfirmationModal
        isOpen={modalState.isOpen}
        title={modalState.title}
        message={modalState.message}
        confirmLabel={modalState.confirmLabel}
        cancelLabel={modalState.cancelLabel}
        isDanger={modalState.isDanger}
        onConfirm={modalState.onConfirm}
        onCancel={() => setModalState(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
