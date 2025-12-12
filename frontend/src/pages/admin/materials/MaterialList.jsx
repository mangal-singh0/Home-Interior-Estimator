
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, DollarSign } from 'lucide-react';
import { getMaterials, createMaterial, updateMaterial, addMaterialRate } from '../../../api/materials';
import { getCategories } from '../../../api/categories';
import { getUnits } from '../../../api/units';
import Table from '../../../components/Table';
import Modal from '../../../components/Modal';

const MaterialList = () => {
    const [materials, setMaterials] = useState([]);
    const [categories, setCategories] = useState([]);
    const [units, setUnits] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // Modal states
    const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
    const [isRateModalOpen, setIsRateModalOpen] = useState(false);
    const [editingMaterial, setEditingMaterial] = useState(null);
    const [selectedMaterialForRate, setSelectedMaterialForRate] = useState(null);

    // Forms
    const { register: regMat, handleSubmit: subMat, reset: resetMat, setValue: setValMat, formState: { errors: errMat } } = useForm();
    const { register: regRate, handleSubmit: subRate, reset: resetRate, formState: { errors: errRate } } = useForm();

    const fetchMaterials = async () => {
        setIsLoading(true);
        try {
            const data = await getMaterials();
            setMaterials(data);
        } catch (error) {
            console.error('Failed to fetch materials', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchDependencies = async () => {
        try {
            const [cats, unis] = await Promise.all([getCategories(), getUnits()]);
            setCategories(cats);
            setUnits(unis);
        } catch (error) {
            console.error('Failed to fetch dependencies', error);
        }
    };

    useEffect(() => {
        fetchMaterials();
        fetchDependencies();
    }, []);

    // Material Modal Handlers
    const handleOpenMaterialModal = (material = null) => {
        if (material) {
            setEditingMaterial(material);
            setValMat('name', material.name);
            setValMat('categoryId', material.category?.id || material.categoryId);
            setValMat('defaultUnitId', material.defaultUnit?.id || material.defaultUnitId);
            // setValMat('sku', material.sku); // If SKU exists
        } else {
            setEditingMaterial(null);
            resetMat();
        }
        setIsMaterialModalOpen(true);
    };

    const handleCloseMaterialModal = () => {
        setIsMaterialModalOpen(false);
        setEditingMaterial(null);
        resetMat();
    };

    const onMaterialSubmit = async (data) => {
        try {
            // Ensure IDs are strings/numbers as expected by backend
            const payload = { ...data };
            if (editingMaterial) {
                await updateMaterial(editingMaterial.id, payload);
            } else {
                await createMaterial(payload);
            }
            handleCloseMaterialModal();
            fetchMaterials();
        } catch (error) {
            console.error('Failed to save material', error);
        }
    };

    // Rate Modal Handlers
    const handleOpenRateModal = (material) => {
        setSelectedMaterialForRate(material);
        resetRate();
        setIsRateModalOpen(true);
    };

    const handleCloseRateModal = () => {
        setIsRateModalOpen(false);
        setSelectedMaterialForRate(null);
        resetRate();
    };

    const onRateSubmit = async (data) => {
        try {
            await addMaterialRate(selectedMaterialForRate.id, {
                amount: parseFloat(data.amount),
                currency: 'USD', // Default or from settings
                effectiveFrom: new Date().toISOString(), // Default to now
            });
            handleCloseRateModal();
            fetchMaterials(); // Update list to show new rate if displayed
        } catch (error) {
            console.error('Failed to add rate', error);
        }
    };

    const columns = [
        { key: 'name', header: 'Name' },
        {
            key: 'category',
            header: 'Category',
            render: (cat) => cat?.name || '-'
        },
        {
            key: 'defaultUnit',
            header: 'Unit',
            render: (u) => u?.symbol || '-'
        },
        {
            key: 'id',
            header: 'Actions',
            render: (_, row) => (
                <button
                    onClick={() => handleOpenRateModal(row)}
                    className="text-green-600 hover:text-green-900 flex items-center text-sm"
                >
                    <DollarSign className="h-4 w-4 mr-1" />
                    Add Rate
                </button>
            )
        }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900">Materials</h1>
                <button
                    onClick={() => handleOpenMaterialModal()}
                    className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Add Material
                </button>
            </div>

            <Table
                columns={columns}
                data={materials}
                isLoading={isLoading}
                onEdit={handleOpenMaterialModal}
            // onDelete not implemented
            />

            {/* Create/Edit Material Modal */}
            <Modal
                isOpen={isMaterialModalOpen}
                onClose={handleCloseMaterialModal}
                title={editingMaterial ? 'Edit Material' : 'Add Material'}
            >
                <form onSubmit={subMat(onMaterialSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Name</label>
                        <input
                            type="text"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                            {...regMat('name', { required: 'Name is required' })}
                        />
                        {errMat.name && <p className="text-red-500 text-xs mt-1">{errMat.name.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Category</label>
                        <select
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                            {...regMat('categoryId', { required: 'Category is required' })}
                        >
                            <option value="">Select Category</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        {errMat.categoryId && <p className="text-red-500 text-xs mt-1">{errMat.categoryId.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Unit</label>
                        <select
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                            {...regMat('defaultUnitId', { required: 'Unit is required' })}
                        >
                            <option value="">Select Unit</option>
                            {units.map(u => (
                                <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
                            ))}
                        </select>
                        {errMat.defaultUnitId && <p className="text-red-500 text-xs mt-1">{errMat.defaultUnitId.message}</p>}
                    </div>

                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                        <button
                            type="submit"
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:col-start-2 sm:text-sm"
                        >
                            Save
                        </button>
                        <button
                            type="button"
                            onClick={handleCloseMaterialModal}
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:col-start-1 sm:text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Add Rate Modal */}
            <Modal
                isOpen={isRateModalOpen}
                onClose={handleCloseRateModal}
                title={`Add Rate for ${selectedMaterialForRate?.name}`}
            >
                <form onSubmit={subRate(onRateSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Amount</label>
                        <input
                            type="number"
                            step="0.01"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                            {...regRate('amount', { required: 'Amount is required', min: 0 })}
                        />
                        {errRate.amount && <p className="text-red-500 text-xs mt-1">{errRate.amount.message}</p>}
                    </div>

                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                        <button
                            type="submit"
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none sm:col-start-2 sm:text-sm"
                        >
                            Add Rate
                        </button>
                        <button
                            type="button"
                            onClick={handleCloseRateModal}
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:col-start-1 sm:text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default MaterialList;
