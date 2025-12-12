
import { Users, Package, Layers, FileText } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
            <div className="flex items-center">
                <div className="flex-shrink-0">
                    <Icon className={`h-6 w-6 text-${color}-600`} aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                    <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
                        <dd>
                            <div className="text-lg font-medium text-gray-900">{value}</div>
                        </dd>
                    </dl>
                </div>
            </div>
        </div>
    </div>
);

const Dashboard = () => {
    // TODO: Fetch real stats from API
    const stats = [
        { title: 'Total Materials', value: '120', icon: Package, color: 'indigo' },
        { title: 'Total Products', value: '45', icon: Layers, color: 'green' },
        { title: 'Total Projects', value: '12', icon: Users, color: 'blue' },
        { title: 'Total Estimates', value: '8', icon: FileText, color: 'orange' },
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
