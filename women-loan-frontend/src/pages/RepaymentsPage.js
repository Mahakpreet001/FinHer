import React, { useState, useEffect } from 'react';
import './Repayments.css';

const RepaymentsPage = () => {
    const [installments, setInstallments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInstallments();
    }, []);

    const fetchInstallments = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('http://localhost:5000/api/loans/my-installments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setInstallments(data.installments);
            }
        } catch (error) {
            console.error('Error fetching installments:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusClass = (status, date) => {
        if (status === 'paid') return 'status-paid';
        if (new Date(date) < new Date()) return 'status-overdue';
        return 'status-pending';
    };

    return (
        <div className="repayments-container">
            <h1>My Repayment Schedule</h1>
            {loading ? (
                <p>Loading schedule...</p>
            ) : installments.length === 0 ? (
                <div className="empty-state">
                    <p>You have no active repayment schedules.</p>
                    <small>Installments are generated once your loan is approved.</small>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="repayments-table">
                        <thead>
                            <tr>
                                <th>Due Date</th>
                                <th>Amount (₹)</th>
                                <th>Loan Purpose</th>
                                <th>Status</th>
                                <th>Paid Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {installments.map(inst => (
                                <tr key={inst.id} className={getStatusClass(inst.status, inst.due_date)}>
                                    <td>{new Date(inst.due_date).toLocaleDateString()}</td>
                                    <td>₹{parseFloat(inst.amount).toLocaleString()}</td>
                                    <td>{inst.purpose}</td>
                                    <td>
                                        <span className={`badge ${getStatusClass(inst.status, inst.due_date)}`}>
                                            {getStatusClass(inst.status, inst.due_date) === 'status-overdue' && inst.status !== 'paid' ? 'Overdue' : inst.status}
                                        </span>
                                    </td>
                                    <td>{inst.paid_date ? new Date(inst.paid_date).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default RepaymentsPage;
