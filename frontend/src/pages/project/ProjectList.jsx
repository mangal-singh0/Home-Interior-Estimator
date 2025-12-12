
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye } from 'lucide-react';
import { getProjects } from '../../api/projects';
import Table from '../../components/Table'; // Correct relative path

const ProjectList = () => {
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProjects = async () => {
            setIsLoading(true);
            try {
                const data = await getProjects();
                setProjects(data);
            } catch (error) {
                console.error('Failed to fetch projects', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const columns = [
        { key: 'name', header: 'Project Name' },
        { key: 'clientName', header: 'Client', render: (val) => val || 'N/A' }, // Assuming clientName might exist
        { key: 'areaSqft', header: 'Area (sqft)' },
        { key: 'projectType', header: 'Type' },
        {
            key: 'id',
            header: 'Actions',
            render: (_, row) => (
                <button
                    onClick={() => navigate(`/projects/create/${row.id}`)} // Redirect to edit/setup
                    className="text-indigo-600 hover:text-indigo-900 flex items-center"
                >
                    <Eye className="h-4 w-4 mr-1" />
                    View/Edit
                </button>
            )
        }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900">Projects</h1>
                <button
                    onClick={() => navigate('/projects/create')}
                    className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    New Project
                </button>
            </div>

            <Table
                columns={columns}
                data={projects}
                isLoading={isLoading}
            // onEdit and onDelete can be added
            />
        </div>
    );
};

export default ProjectList;
