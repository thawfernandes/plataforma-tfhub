import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AdminLayout from '../layouts/AdminLayout';
import { PrivateRoute } from './PrivateRoute';

import HomeView from '../modules/institutional/views/HomeView';
import ProductsListView from '../modules/products/views/ProductsListView';
import ServicesListView from '../modules/services/views/ServicesListView';
import ContentHubView from '../modules/content/views/ContentHubView';
import PortfolioListView from '../modules/portfolio/views/PortfolioListView';
import RecognitionsView from '../modules/certificates/views/RecognitionsView';
import LoginView from '../modules/client/views/LoginView';
import AdminDashboardView from '../modules/admin/views/AdminDashboardView';
import ProductDetailView from '../modules/products/views/ProductDetailView';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomeView />} />
        <Route path="produtos" element={<ProductsListView />} />
        <Route path="produtos/:slug" element={<ProductDetailView />} />
        <Route path="servicos" element={<ServicesListView />} />
        <Route path="conteudo" element={<ContentHubView />} />
        <Route path="portfolio" element={<PortfolioListView />} />
        <Route path="certificados" element={<RecognitionsView />} />
        {/* Internal Admin Login Route (no public nav links) */}
        <Route path="login" element={<LoginView />} />
        {/* Redirect deprecated public client/cart URLs gracefully */}
        <Route path="cliente" element={<Navigate to="/" replace />} />
        <Route path="carrinho" element={<Navigate to="/produtos" replace />} />
      </Route>

      {/* Protected Admin Panel */}
      <Route path="/admin" element={
        <PrivateRoute requiredRole="admin">
          <AdminLayout />
        </PrivateRoute>
      }>
        <Route index element={<AdminDashboardView />} />
        <Route path="desafio" element={<AdminDashboardView />} />
        <Route path="calendario" element={<Navigate to="/admin/desafio" replace />} />
        <Route path="produtos" element={<AdminDashboardView />} />
        <Route path="pedidos" element={<AdminDashboardView />} />
        <Route path="servicos" element={<AdminDashboardView />} />
        <Route path="conteudo" element={<AdminDashboardView />} />
        <Route path="portfolio" element={<AdminDashboardView />} />
        <Route path="equipe" element={<AdminDashboardView />} />
        <Route path="certificados" element={<AdminDashboardView />} />
        <Route path="depoimentos" element={<AdminDashboardView />} />
        <Route path="faq" element={<AdminDashboardView />} />
        <Route path="configuracoes" element={<AdminDashboardView />} />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
