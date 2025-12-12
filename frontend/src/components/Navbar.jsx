
import useAuth from '../hooks/useAuth';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-gray-200">
            <div className="flex items-center">
                {/* Mobile menu button could go here */}
                <h1 className="text-xl font-semibold text-gray-800">
                    {/* Dynamic Title could go here based on Route */}
                    Welcome
                </h1>
            </div>
            <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-gray-700">
                    <User className="h-5 w-5" />
                    <span className="font-medium">{user?.username || 'Admin'}</span>
                </div>
                <button
                    onClick={logout}
                    className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                    title="Logout"
                >
                    <LogOut className="h-5 w-5" />
                </button>
            </div>
        </header>
    );
};

export default Navbar;
