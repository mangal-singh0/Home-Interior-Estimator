
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { Save, FileText, Download, Plus, Trash2 } from 'lucide-react';
import { getProjects } from '../../api/projects';
import { getProducts } from '../../api/products';
import { createEstimate } from '../../api/estimates';
import Table from '../../components/Table'; // Reusing Table for breakdown

const EstimateCreate = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [projects, setProjects] = useState([]);
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [estimateResult, setEstimateResult] = useState(null);

    const { register, control, handleSubmit, watch, formState: { errors } } = useForm({
        defaultValues: {
            projectId: '',
            items: [{ productId: '', quantity: 1 }]
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items"
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [projs, prods] = await Promise.all([getProjects(), getProducts()]);
                setProjects(projs);
                setProducts(prods);
            } catch (error) {
                console.error("Failed to load data", error);
            }
        };
        loadData();
    }, []);

    const onCalculate = async (data) => {
        setIsLoading(true);
        try {
            // Assuming createEstimate saves AND calculates, returning the result
            const result = await createEstimate({
                projectId: data.projectId,
                items: data.items.map(item => ({
                    productId: item.productId,
                    quantity: parseInt(item.quantity)
                }))
            });
            setEstimateResult(result);
            setStep(2); // Move to result view
        } catch (error) {
            console.error("Failed to calculate estimate", error);
            alert("Failed to calculate estimate");
        } finally {
            setIsLoading(false);
        }
    };

    // Columns for the breakdown table
    const resultColumns = [
        { key: 'materialName', header: 'Material' },
        { key: 'quantity', header: 'Quantity' },
        { key: 'unit', header: 'Unit' },
        { key: 'rate', header: 'Rate' },
        { key: 'totalCost', header: 'Total Cost' } // Adjust keys based on actual backend response
    ];

    // Identify items from backend response. Assuming result.lineItems or similiar
    const lineItems = estimateResult?.lineItems || [];

    return (
        <div className="max-w-5xl mx-auto pb-10">
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Create Estimate</h1>

            {step === 1 && (
                <div className="bg-white shadow rounded-lg p-6">
                    <form onSubmit={handleSubmit(onCalculate)}>
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700">Select Project</label>
                            <select
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                {...register('projectId', { required: 'Project is required' })}
                            >
                                <option value="">Select Project</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                            {errors.projectId && <p className="text-red-500 text-xs mt-1">{errors.projectId.message}</p>}
                        </div>

                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-gray-700">Add Products</label>
                                <button
                                    type="button"
                                    onClick={() => append({ productId: '', quantity: 1 })}
                                    className="flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                                >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Product
                                </button>
                            </div>

                            <div className="space-y-3">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="flex gap-4 items-center">
                                        <div className="flex-1">
                                            <select
                                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                                {...register(`items.${index}.productId`, { required: true })}
                                            >
                                                <option value="">Select Product</option>
                                                {products.map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="w-24">
                                            <input
                                                type="number"
                                                min="1"
                                                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                                placeholder="Qty"
                                                {...register(`items.${index}.quantity`, { required: true, min: 1 })}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => remove(index)}
                                            className="text-red-400 hover:text-red-600"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50"
                            >
                                <FileText className="h-5 w-5 mr-2" />
                                {isLoading ? 'Calculating...' : 'Calculate Estimate'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {step === 2 && estimateResult && (
                <div className="space-y-6">
                    <div className="bg-white shadow rounded-lg p-6">
                        <div className="md:flex md:items-center md:justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">Estimate Result</h2>
                                <p className="text-gray-500">Total Cost: <span className="text-green-600 font-bold">${estimateResult.totalCost || 0}</span></p>
                            </div>
                            <div className="flex space-x-3 mt-4 md:mt-0">
                                <button
                                    onClick={() => alert("Simulating PDF Export")} // Real export via API
                                    className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                >
                                    <Download className="h-5 w-5 mr-2" />
                                    Export PDF
                                </button>
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                                >
                                    <Save className="h-5 w-5 mr-2" />
                                    Finish
                                </button>
                            </div>
                        </div>

                        {/* Use custom rendering if line items structure is complex, or the generic Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200 current-estimate-details">
                                    {lineItems.length > 0 ? (
                                        lineItems.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.materialName || 'Material'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.quantity}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.unit || '-'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.rate}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right">{item.cost}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="5" className="px-6 py-4 text-center">No breakdown details available</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EstimateCreate;
