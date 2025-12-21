import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';

const AdminLoanManager = () => {
    const [loans, setLoans] = useState([]);
    const [selectedLoan, setSelectedLoan] = useState(null);
    const [installments, setInstallments] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchApprovedLoans();
    }, []);

    const fetchApprovedLoans = async () => {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/admin/approved-loans', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) setLoans(data.loans);
    };

    const handleViewInstallments = async (loan) => {
        setSelectedLoan(loan);
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await fetch(`http://localhost:5000/api/admin/loan/${loan.id}/installments`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) setInstallments(data.installments);
        setLoading(false);
    };

    const markPaid = async (instId) => {
        if (!window.confirm('Mark this installment as PAID?')) return;

        const token = localStorage.getItem('token');
        const res = await fetch(`http://localhost:5000/api/admin/installment/${instId}/pay`, {
            method: 'PUT',
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();

        if (data.success) {
            // Update local state
            setInstallments(installments.map(inst =>
                inst.id === instId ? data.installment : inst
            ));
        }
    };

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h1>💰 Repayment Manager</h1>
                <p>Track payments for approved loans</p>
            </header>

            <div className="admin-content">
                <div className="dashboard-grid">
                    {/* List of Approved Loans */}
                    <div className="card">
                        <h3>Approved Loans ({loans.length})</h3>
                        <div className="table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Applicant</th>
                                        <th>Loan Amount</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loans.map(loan => (
                                        <tr key={loan.id} className={selectedLoan?.id === loan.id ? 'active-row' : ''}>
                                            <td>
                                                <strong>{loan.applicant_name}</strong><br />
                                                <small>{loan.email}</small>
                                            </td>
                                            <td>₹{parseFloat(loan.loan_amount).toLocaleString()}</td>
                                            <td>
                                                <button
                                                    className="btn-view"
                                                    onClick={() => handleViewInstallments(loan)}
                                                >
                                                    Manage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Installment Details Panel */}
                    {selectedLoan && (
                        <div className="card full-width">
                            <h3>Payment Schedule: {selectedLoan.applicant_name}</h3>
                            {loading ? <p>Loading...</p> : (
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Due Date</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {installments.map(inst => (
                                            <tr key={inst.id}>
                                                <td>{new Date(inst.due_date).toLocaleDateString()}</td>
                                                <td>₹{inst.amount}</td>
                                                <td>
                                                    <span className={`status-badge ${inst.status}`}>
                                                        {inst.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    {inst.status !== 'paid' && (
                                                        <button
                                                            className="btn-approve"
                                                            onClick={() => markPaid(inst.id)}
                                                        >
                                                            Mark Paid
                                                        </button>
                                                    )}
                                                    {inst.status === 'paid' && <span className="check-icon">✅</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminLoanManager;
