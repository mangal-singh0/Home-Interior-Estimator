
import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft, RefreshCw } from 'lucide-react';
import { createProduct, getProduct, updateProduct } from '../../../api/products';
import { getMaterials } from '../../../api/materials';
import { getUnits } from '../../../api/units';

const ProductCreate = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;
    const [isLoading, setIsLoading] = useState(false);
    const [materials, setMaterials] = useState([]);
    const [units, setUnits] = useState([]);

    const { register, control, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            description: '',
            width: 0,
            height: 0,
            depth: 0,
            recipes: []
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "recipes"
    });

    useEffect(() => {
        const loadDependencies = async () => {
            try {
                const [mats, unis] = await Promise.all([getMaterials(), getUnits()]);
                setMaterials(mats);
                setUnits(unis);

                if (isEditMode) {
                    setIsLoading(true);
                    const product = await getProduct(id);
                    reset({
                        name: product.name,
                        description: product.description,
                        width: product.width,
                        height: product.height,
                        depth: product.depth,
                        recipes: product.recipes || [] // Assuming recipes come populated
                    });
                    setIsLoading(false);
                }
            } catch (error) {
                console.error('Failed to load data', error);
                setIsLoading(false);
            }
        };
        loadDependencies();
    }, [id, isEditMode, reset]);

    const onSubmit = async (data) => {
        try {
            if (isEditMode) {
                await updateProduct(id, data);
            } else {
                await createProduct(data);
            }
            navigate('/admin/products');
        } catch (error) {
            console.error('Failed to save product', error);
            alert('Failed to save product');
        }
    };

    // Helper to validate expression locally
    const validateExpression = (expression) => {
        try {
            // Mock variables for validation
            const context = {
                project: { area: 100 },
                count: 10,
                dims: { width: 10, height: 10, depth: 10 }
            };
            // Simple safety check - in production use a proper parser or backend validation
            // This is just a UI feedback mechanism.
            // eslint-disable-next-line no-new-func
            const func = new Function('project', 'count', 'dims', `return ${expression}`);
            const result = func(context.project, context.count, context.dims);
            return !isNaN(result);
        } catch (e) {
            return false;
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-10">
            <div className="flex items-center mb-6">
                <button onClick={() => navigate('/admin/products')} className="mr-4 text-gray-600 hover:text-gray-900">
                    <ArrowLeft className="h-6 w-6" />
                </button>
                <h1 className="text-2xl font-semibold text-gray-900">
                    {isEditMode ? 'Edit Product' : 'Create Product'}
                </h1>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Basic Info */}
                <div className="bg-white shadow rounded-lg p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
                    <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                        <div className="sm:col-span-4">
                            <label className="block text-sm font-medium text-gray-700">Name</label>
                            <input
                                type="text"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('name', { required: 'Name is required' })}
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                        </div>

                        <div className="sm:col-span-6">
                            <label className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea
                                rows={3}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('description')}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Height (mm)</label>
                            <input
                                type="number"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('height', { valueAsNumber: true })}
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Width (mm)</label>
                            <input
                                type="number"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('width', { valueAsNumber: true })}
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Depth (mm)</label>
                            <input
                                type="number"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('depth', { valueAsNumber: true })}
                            />
                        </div>
                    </div>
                </div>

                {/* Recipe Builder */}
                <div className="bg-white shadow rounded-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-medium text-gray-900">Recipe Builder</h2>
                        <button
                            type="button"
                            onClick={() => append({ materialId: '', expression: '', unitId: '' })}
                            className="flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none"
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Component
                        </button>
                    </div>

                    <div className="space-y-4">
                        {fields.map((field, index) => (
                            <div key={field.id} className="border rounded-md p-4 bg-gray-50 relative">
                                <button
                                    type="button"
                                    onClick={() => remove(index)}
                                    className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    <div className="sm:col-span-2 lg:col-span-1">
                                        <label className="block text-xs font-medium text-gray-500">Material</label>
                                        <select
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-1"
                                            {...register(`recipes.${index}.materialId`, { required: true })}
                                        >
                                            <option value="">Select Material</option>
                                            {materials.map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="sm:col-span-2 lg:col-span-2">
                                        <label className="block text-xs font-medium text-gray-500">
                                            Expression (variables available: `dims`, `count`, `project`)
                                        </label>
                                        <div className="mt-1 flex rounded-md shadow-sm">
                                            <textarea
                                                rows={1}
                                                className="flex-1 min-w-0 block w-full rounded-none rounded-l-md border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-1 font-mono"
                                                placeholder="e.g. dims.width * dims.height / 1000"
                                                {...register(`recipes.${index}.expression`, { required: true })}
                                            />
                                            <button
                                                type="button"
                                                className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm"
                                                title="Validate Expression"
                                                onClick={() => {
                                                    const expr = watch(`recipes.${index}.expression`);
                                                    const isValid = validateExpression(expr);
                                                    alert(isValid ? "Valid Expression!" : "Invalid Expression!");
                                                }}
                                            >
                                                <RefreshCw className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2 lg:col-span-1">
                                        <label className="block text-xs font-medium text-gray-500">Unit</label>
                                        <select
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-1"
                                            {...register(`recipes.${index}.unitId`, { required: true })}
                                        >
                                            <option value="">Select Unit</option>
                                            {units.map(u => (
                                                <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {fields.length === 0 && (
                            <div className="text-center py-6 text-gray-500 text-sm">
                                No components added. Click "Add Component" to define the recipe.
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50"
                    >
                        <Save className="h-5 w-5 mr-2" />
                        {isLoading ? 'Saving...' : 'Save Product'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductCreate;
