
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft } from 'lucide-react';
import { createProject } from '../../api/projects';

const ProjectCreate = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            projectType: 'residential',
            areaSqft: 0,
            rooms: 1,
            hasPainting: true,
            hasFurniture: true,
            paintCoverage: 100, // example defaults
            paintCoats: 2
        }
    });

    const onSubmit = async (data) => {
        setIsLoading(true);
        try {
            // Structure the payload as backend expects
            const payload = {
                name: data.name,
                // clientName: data.clientName, // Todo: Add field
                area: parseFloat(data.areaSqft),
                rooms: parseInt(data.rooms),
                factors: {
                    painting: data.hasPainting ? 1.0 : 0.0,
                    furniture: data.hasFurniture ? 1.0 : 0.0,
                    paint_coverage: parseFloat(data.paintCoverage || 0),
                    paint_coats: parseFloat(data.paintCoats || 0),
                    project_type: data.projectType === 'residential' ? 1.0 : 2.0 // Example mapping
                }
            };

            await createProject(payload);
            navigate('/projects');
        } catch (error) {
            console.error('Failed to create project', error);
            alert('Failed to create project');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto pb-10">
            <div className="flex items-center mb-6">
                <button onClick={() => navigate('/projects')} className="mr-4 text-gray-600 hover:text-gray-900">
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-semibold text-gray-900">Setup Project</h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Basic Details */}
                <div className="bg-white shadow rounded-lg p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Project Details</h2>
                    <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Project Name</label>
                            <input
                                type="text"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('name', { required: 'Project Name is required' })}
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Project Type</label>
                            <select
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('projectType')}
                            >
                                <option value="residential">Residential</option>
                                <option value="commercial">Commercial</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Area (Sqft)</label>
                            <input
                                type="number"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('areaSqft', { required: true, min: 1 })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Rooms / Spaces</label>
                            <input
                                type="number"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('rooms', { required: true, min: 1 })}
                            />
                        </div>
                    </div>
                </div>

                {/* Configuration Toggles & Factors */}
                <div className="bg-white shadow rounded-lg p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Scope & Factors</h2>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-700">Include Painting?</label>
                            <input type="checkbox" className="h-4 w-4 text-indigo-600 border-gray-300 rounded" {...register('hasPainting')} />
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-700">Include Furniture?</label>
                            <input type="checkbox" className="h-4 w-4 text-indigo-600 border-gray-300 rounded" {...register('hasFurniture')} />
                        </div>

                        <div className="border-t pt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Paint Coverage (sqft/L)</label>
                                <input
                                    type="number"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    {...register('paintCoverage')}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Paint Coats</label>
                                <input
                                    type="number"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    {...register('paintCoats')}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50"
                    >
                        <Save className="h-5 w-5 mr-2" />
                        {isLoading ? 'Creating...' : 'Create Project'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProjectCreate;
