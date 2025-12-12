
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import Login from '../pages/auth/Login';
import Dashboard from '../pages/dashboard/Dashboard';
import CategoryList from '../pages/admin/categories/CategoryList';
import UnitList from '../pages/admin/units/UnitList';
import MaterialList from '../pages/admin/materials/MaterialList';
import ProductList from '../pages/admin/products/ProductList';
import ProductCreate from '../pages/admin/products/ProductCreate';
import ProjectList from '../pages/project/ProjectList';
import ProjectCreate from '../pages/project/ProjectCreate';
import EstimateCreate from '../pages/estimate/EstimateCreate';
import EstimateDetails from '../pages/estimate/EstimateDetails';

// Placeholder components for routes not yet implemented
const Placeholder = ({ title }) => <div className="p-4"><h1>{title}</h1></div>;

const AppRouter = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route element={<AuthLayout />}>
                <Route path="/login" element={<Login />} />
            </Route>

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />


                    <Route path="/admin/categories" element={<CategoryList />} />

                    <Route path="/admin/units" element={<UnitList />} />
                    <Route path="/admin/materials" element={<MaterialList />} />
                    <Route path="/admin/products" element={<ProductList />} />
                    <Route path="/admin/products/create" element={<ProductCreate />} />
                    <Route path="/admin/products/edit/:id" element={<ProductCreate />} />
                    <Route path="/projects" element={<ProjectList />} />
                    <Route path="/projects/create" element={<ProjectCreate />} />
                    <Route path="/projects/create/:id" element={<ProjectCreate />} />

                    <Route path="/estimates/create" element={<EstimateCreate />} />
                    <Route path="/estimates/:id" element={<EstimateDetails />} />
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Route>
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
};

export default AppRouter;
