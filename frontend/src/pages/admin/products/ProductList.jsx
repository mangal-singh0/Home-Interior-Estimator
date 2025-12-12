
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { getProducts } from '../../../api/products';
import Table from '../../../components/Table';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);
            try {
                const data = await getProducts();
                setProducts(data);
            } catch (error) {
                console.error('Failed to fetch products', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const columns = [
        { key: 'name', header: 'Name' },
        { key: 'description', header: 'Description' },
        {
            key: 'baseDimensions',
            header: 'Dimensions (HxWxD)',
            render: (_, row) => `${row.height || 0} x ${row.width || 0} x ${row.depth || 0}`
        }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
                <button
                    onClick={() => navigate('/admin/products/create')}
                    className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
                >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Product
                </button>
            </div>

            <Table
                columns={columns}
                data={products}
                isLoading={isLoading}
                onEdit={(row) => navigate(`/admin/products/edit/${row.id}`)}
            // onDelete not implemented
            />
        </div>
    );
};

export default ProductList;
