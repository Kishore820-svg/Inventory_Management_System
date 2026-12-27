import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

interface Item {
    item_id?: number;
    supplier_name: string;
    item_name: string;
    stock_qty: number;
    unit_price: number;
    availability: string;
}

const API_URL = 'http://localhost:5000/api/items';

function App() {
    const [itemId, setItemId] = useState('');
    const [supplierName, setSupplierName] = useState('');
    const [itemName, setItemName] = useState('');
    const [stockQty, setStockQty] = useState('0');
    const [unitPrice, setUnitPrice] = useState('');
    const [availability, setAvailability] = useState('In Stock');
    const [items, setItems] = useState<Item[]>([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        getAllItems();
    }, []);

    function clearForm() {
        setItemId('');
        setSupplierName('');
        setItemName('');
        setStockQty('0');
        setUnitPrice('');
        setAvailability('In Stock');
    }

    async function getAllItems() {
        try {
            const res = await axios.get(API_URL);
            setItems(res.data);
        } catch {
            setMessage('Failed to load items.');
        }
    }

    async function getItemById() {
        if (!itemId) return setMessage('Enter an Item ID to search.');
        try {
            const res = await axios.get(`${API_URL}/${itemId}`);
            setItems(res.data);
            setMessage('');
        } catch {
            setMessage('Item not found.');
        }
    }

    async function addItem() {
        if (!supplierName || !itemName || !unitPrice) {
            return setMessage('Please fill Supplier Name, Item Name, and Unit Price.');
        }
        try {
            await axios.post(API_URL, {
                supplier_name: supplierName,
                item_name: itemName,
                stock_qty: Number(stockQty),
                unit_price: Number(unitPrice),
                availability,
            });
            setMessage('Item added successfully.');
            clearForm();
            getAllItems();
        } catch {
            setMessage('Failed to add item.');
        }
    }

    function editItem(item: Item) {
        setItemId(String(item.item_id));
        setSupplierName(item.supplier_name);
        setItemName(item.item_name);
        setStockQty(String(item.stock_qty));
        setUnitPrice(String(item.unit_price));
        setAvailability(item.availability);
    }

    async function updateItem() {
        if (!itemId) return setMessage('Select an item to update or enter an Item ID.');
        try {
            await axios.put(`${API_URL}/${itemId}`, {
                supplier_name: supplierName,
                item_name: itemName,
                stock_qty: Number(stockQty),
                unit_price: Number(unitPrice),
                availability,
            });
            setMessage('Item updated successfully.');
            clearForm();
            getAllItems();
        } catch {
            setMessage('Failed to update item.');
        }
    }

    async function updateAvailability(id: number, newStatus: string) {
        try {
            await axios.patch(`${API_URL}/${id}`, { availability: newStatus });
            getAllItems();
        } catch {
            setMessage('Failed to update status.');
        }
    }

    async function deleteItem(id: number) {
        try {
            await axios.delete(`${API_URL}/${id}`);
            setMessage('Item deleted successfully.');
            getAllItems();
        } catch {
            setMessage('Failed to delete item.');
        }
    }

    return (
        <div className="container">
            <h1>Inventory Management System</h1>
            {message && <p className="status-msg">{message}</p>}

            <div className="form-card">
                <div className="form-grid">
                    <input
                        type="number"
                        placeholder="Item ID (for search/update)"
                        value={itemId}
                        onChange={(e) => setItemId(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Supplier Name"
                        value={supplierName}
                        onChange={(e) => setSupplierName(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Item Name"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                    />
                    <input
                        type="number"
                        placeholder="Stock Qty"
                        value={stockQty}
                        onChange={(e) => setStockQty(e.target.value)}
                    />
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Unit Price"
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(e.target.value)}
                    />
                    <select
                        value={availability}
                        onChange={(e) => setAvailability(e.target.value)}
                    >
                        <option value="In Stock">In Stock</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                        <option value="Discontinued">Discontinued</option>
                    </select>
                </div>

                <div className="button-row">
                    <button onClick={addItem}>Save</button>
                    <button onClick={updateItem}>Update</button>
                    <button onClick={getAllItems}>Get All</button>
                    <button onClick={getItemById}>Search by ID</button>
                    <button onClick={clearForm}>Clear</button>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Supplier</th>
                        <th>Item Name</th>
                        <th>Stock Qty</th>
                        <th>Unit Price</th>
                        <th>Availability</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item) => (
                        <tr key={item.item_id}>
                            <td>{item.item_id}</td>
                            <td>{item.supplier_name}</td>
                            <td>{item.item_name}</td>
                            <td>{item.stock_qty}</td>
                            <td>{item.unit_price}</td>
                            <td>
                                <select
                                    value={item.availability}
                                    onChange={(e) =>
                                        updateAvailability(item.item_id!, e.target.value)
                                    }
                                >
                                    <option value="In Stock">In Stock</option>
                                    <option value="Low Stock">Low Stock</option>
                                    <option value="Out of Stock">Out of Stock</option>
                                    <option value="Discontinued">Discontinued</option>
                                </select>
                            </td>
                            <td>
                                <button onClick={() => editItem(item)}>Edit</button>
                                <button onClick={() => deleteItem(item.item_id!)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default App;