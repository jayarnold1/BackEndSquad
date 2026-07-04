import { createBrowserRouter } from "react-router";
import RootLayout from "./layouts/RootLayout";
import AuthLayout from "./layouts/AuthLayout";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyCode from "./pages/auth/VerifyCode";
import CreateNewPassword from "./pages/auth/CreateNewPassword";

// Main Pages
import HomePage from "./pages/HomePage";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import FAQ from "./pages/FAQ";
import NotFound from "./pages/NotFound";
import LoadingScreen from "./pages/LoadingScreen";
import FailurePage from "./pages/FailurePage";

// Medical Pages
import HealthCheck from "./pages/HealthCheck";
import HealthRecords from "./pages/HealthRecords";
import HealthTips from "./pages/HealthTips";
import LabResults from "./pages/LabResults";
import Appointments from "./pages/Appointments";
import AppointmentCard from "./pages/AppointmentCard";
import ScheduleCalendar from "./pages/ScheduleCalendar";

// Doctor Pages
import DoctorSearch from "./pages/DoctorSearch";
import DoctorDetail from "./pages/DoctorDetail";
import DoctorChat from "./pages/DoctorChat";
import VirtualConsultation from "./pages/VirtualConsultation";

// Emergency & Services
import EmergencyPage from "./pages/Emergency";
import CustomerService from "./pages/CustomerService";
import BMKG from "./pages/BMKG";
import Services from "./pages/Services";

// Shop / Pharmacy
import Cart from "./pages/Cart";
import HospitalOutlet from "./pages/HospitalOutlet";
import Payment from "./pages/Payment";
import PharmacyOrder from "./pages/PharmacyOrder";
import Products from "./pages/Products";

// Community & Social
import CommunityForum from "./pages/CommunityForum";
import CommunityDetail from "./pages/CommunityDetail";
import BloodDonation from "./pages/BloodDonation";
import ReferralSystem from "./pages/ReferralSystem";

// User Features
import ActivityLogs from "./pages/ActivityLogs";
import PointsRedemption from "./pages/PointsRedemption";
import Search from "./pages/Search";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import InventoryManagement from "./pages/admin/InventoryManagement";
import DoctorScheduleCMS from "./pages/admin/DoctorScheduleCMS";
import AdminCommunities from "./pages/admin/AdminCommunities";
import AdminSendNotification from "./pages/admin/AdminSendNotification";
import AdminTipsManagement from "./pages/admin/AdminTipsManagement";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      // Home & Info
      { index: true, Component: HomePage },
      { path: "dashboard", Component: Dashboard },
      { path: "about", Component: About },
      { path: "faq", Component: FAQ },
      { path: "services", Component: Services },
      { path: "search", Component: Search },

      // Medical
      { path: "health-check", Component: HealthCheck },
      { path: "health-records", Component: HealthRecords },
      { path: "health-tips", Component: HealthTips },
      { path: "lab-results", Component: LabResults },

      // Appointments & Calendar
      { path: "appointments", Component: Appointments },
      { path: "appointments/:id", Component: AppointmentCard },
      { path: "calendar", Component: ScheduleCalendar },

      // Doctors
      { path: "doctors", Component: DoctorSearch },
      { path: "doctors/:id", Component: DoctorDetail },
      { path: "consultation/:doctorId", Component: DoctorChat },
      { path: "virtual-consultation", Component: VirtualConsultation },

      // Emergency & Utilities
      { path: "emergency", Component: EmergencyPage },
      { path: "customer-service", Component: CustomerService },
      { path: "bmkg", Component: BMKG },

      // Shop
      { path: "cart", Component: Cart },
      { path: "outlet", Component: HospitalOutlet },
      { path: "outlet/:hospitalId", Component: HospitalOutlet },
      { path: "payment", Component: Payment },
      { path: "pharmacy", Component: PharmacyOrder },
      { path: "products", Component: Products },

      // Community
      { path: "community", Component: CommunityForum },
      { path: "community/:communityId", Component: CommunityDetail },
      { path: "blood-donation", Component: BloodDonation },
      { path: "referral", Component: ReferralSystem },

      // User Features
      { path: "activity-logs", Component: ActivityLogs },
      { path: "points", Component: PointsRedemption },

      // Utility
      { path: "loading", Component: LoadingScreen },
      { path: "error", Component: FailurePage },

      // Admin
      {
        path: "admin",
        children: [
          { index: true, Component: AdminDashboard },
          { path: "dashboard", Component: AdminDashboard },
          { path: "inventory", Component: InventoryManagement },
          { path: "doctor-schedule", Component: DoctorScheduleCMS },
          { path: "communities", Component: AdminCommunities },
          { path: "send-notification", Component: AdminSendNotification },
          { path: "tips", Component: AdminTipsManagement },
        ],
      },
    ],
  },
  {
    path: "/auth",
    Component: AuthLayout,
    children: [
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "forgot-password", Component: ForgotPassword },
      { path: "verify-code", Component: VerifyCode },
      { path: "create-password", Component: CreateNewPassword },
    ],
  },
  { path: "*", Component: NotFound },
]);
