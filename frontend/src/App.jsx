import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';

// Core Pages
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import ProductPage from './pages/ProductPage';
import CreateProduct from './pages/CreateProduct';
import EditProduct from './pages/EditProduct';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import Governance from './pages/Governance';
import AdminDashboard from './pages/AdminDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Checkout from './pages/Checkout';
import UserDashboard from './pages/UserDashboard';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import NotFound from './pages/NotFound';

// Public Pages
import AboutUs from './pages/public/AboutUs';
import ContactUs from './pages/public/ContactUs';
import Careers from './pages/public/Careers';
import FAQ from './pages/public/FAQ';
import Documentation from './pages/public/Documentation';
import Whitepaper from './pages/public/Whitepaper';
import GovernanceOverview from './pages/public/GovernanceOverview';
import Roadmap from './pages/public/Roadmap';
import Blog from './pages/public/Blog';
import PressKit from './pages/public/PressKit';

// Marketplace Pages
import FeaturedCollections from './pages/marketplace/FeaturedCollections';
import TrendingProducts from './pages/marketplace/TrendingProducts';
import SellerDirectory from './pages/marketplace/SellerDirectory';
import ProductComparison from './pages/marketplace/ProductComparison';
import CategoryExplorer from './pages/marketplace/CategoryExplorer';

// User Pages
import Wishlist from './pages/user/Wishlist';
import SavedProducts from './pages/user/SavedProducts';
import NotificationsPage from './pages/user/NotificationsPage';
import ActivityFeed from './pages/user/ActivityFeed';
import ReferralProgram from './pages/user/ReferralProgram';
import RewardsCenter from './pages/user/RewardsCenter';

// Support Pages
import SupportCenter from './pages/support/SupportCenter';
import TicketSystem from './pages/support/TicketSystem';
import KnowledgeBase from './pages/support/KnowledgeBase';
import CommunityForum from './pages/support/CommunityForum';

function App() {
  return (
    <Layout>
      <Routes>
        {/* Core Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/product/:id/edit" element={<EditProduct />} />
        <Route path="/create-product" element={<CreateProduct />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/governance" element={<Governance />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/super-admin" element={<SuperAdminDashboard />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/user-dashboard" element={<UserDashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Public Pages */}
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/docs" element={<Documentation />} />
        <Route path="/whitepaper" element={<Whitepaper />} />
        <Route path="/governance-overview" element={<GovernanceOverview />} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/press" element={<PressKit />} />

        {/* Marketplace Sub-Pages */}
        <Route path="/collections" element={<FeaturedCollections />} />
        <Route path="/trending" element={<TrendingProducts />} />
        <Route path="/sellers" element={<SellerDirectory />} />
        <Route path="/compare" element={<ProductComparison />} />
        <Route path="/categories" element={<CategoryExplorer />} />

        {/* User Pages */}
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/saved" element={<SavedProducts />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/activity" element={<ActivityFeed />} />
        <Route path="/referral" element={<ReferralProgram />} />
        <Route path="/rewards" element={<RewardsCenter />} />

        {/* Support Pages */}
        <Route path="/support" element={<SupportCenter />} />
        <Route path="/support/tickets" element={<TicketSystem />} />
        <Route path="/support/kb" element={<KnowledgeBase />} />
        <Route path="/support/forum" element={<CommunityForum />} />

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

export default App;
