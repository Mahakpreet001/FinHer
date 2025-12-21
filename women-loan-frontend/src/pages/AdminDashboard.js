import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const [selectedApplication, setSelectedApplication] = useState(null);

    const calculateEMI = (amount, rate, months) => {
        const r = rate / 12 / 100;
        const emi = (amount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
        return emi.toFixed(2);
    };

    const getClearanceDate = (startDate, months) => {
        const date = new Date(startDate);
        date.setMonth(date.getMonth() + months);
        return date.toLocaleDateString(undefined, {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    useEffect(() => {
        // Check if user is admin
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');

        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }

        fetchApplications(token);
    }, [navigate]);

    const fetchApplications = async (token) => {
        try {
            const response = await fetch('http://localhost:5000/api/admin/all-applications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setApplications(data.applications);
            }
        } catch (error) {
            console.error('Error fetching applications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/admin/application/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await response.json();
            if (data.success) {
                // Update local state
                setApplications(apps =>
                    apps.map(app => app.id === id ? { ...app, status: newStatus } : app)
                );
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };



    if (loading) return <div>Loading Admin Portal...</div>;

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h1>🛡️ Admin Portal</h1>
            </header>

            <div className="admin-content">
                <div className="stats-cards">
                    <div className="stat-card">
                        <h3>Total Applications</h3>
                        <p>{applications.length}</p>
                    </div>
                    <div className="stat-card">
                        <h3>Pending</h3>
                        <p>{applications.filter(a => a.status === 'pending').length}</p>
                    </div>
                    <div className="stat-card">
                        <h3>Approved</h3>
                        <p>{applications.filter(a => a.status === 'approved').length}</p>
                    </div>
                </div>

                <div className="applications-table-container">
                    <h2>Loan Applications</h2>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Applicant</th>
                                <th>Business</th>
                                <th>Amount</th>
                                <th>Income</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.map(app => (
                                <tr key={app.id}>
                                    <td>#{app.id}</td>
                                    <td>
                                        <div className="applicant-info">
                                            <span className="name">{app.applicant_name}</span>
                                            <small>{app.applicant_email}</small>
                                        </div>
                                    </td>
                                    <td>{app.purpose}</td>
                                    <td>₹{parseFloat(app.loan_amount).toLocaleString()}</td>
                                    <td>₹{parseFloat(app.annual_income || 0).toLocaleString()}</td>
                                    <td>
                                        <span className={`status-badge status-${app.status}`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn-view"
                                                onClick={() => setSelectedApplication(app)}
                                            >
                                                👁 View
                                            </button>
                                            {app.status === 'pending' && (
                                                <>
                                                    <button
                                                        className="btn-approve"
                                                        onClick={() => handleStatusUpdate(app.id, 'approved')}
                                                    >
                                                        ✓ Approve
                                                    </button>
                                                    <button
                                                        className="btn-reject"
                                                        onClick={() => handleStatusUpdate(app.id, 'rejected')}
                                                    >
                                                        ✗ Reject
                                                    </button>
                                                </>
                                            )}
                                            {app.status !== 'pending' && (
                                                <span className="action-done">Completed</span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {selectedApplication && (
                <div className="modal-overlay" onClick={() => setSelectedApplication(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Application Details #{selectedApplication.id}</h2>
                            <button className="close-btn" onClick={() => setSelectedApplication(null)}>&times;</button>
                        </div>
                        <div className="modal-body">
                            <div className="detail-section">
                                <h3>👤 Applicant Details</h3>
                                <div className="detail-row"><strong>Name:</strong> <span>{selectedApplication.applicant_name}</span></div>
                                <div className="detail-row"><strong>Email:</strong> <span>{selectedApplication.applicant_email}</span></div>
                                <div className="detail-row"><strong>Phone:</strong> <span>{selectedApplication.applicant_phone}</span></div>
                                <div className="detail-row"><strong>Aadhar:</strong> <span>{selectedApplication.aadhar_number || 'N/A'}</span></div>
                            </div>
                            <div className="detail-section">
                                <h3>🏢 Business & Financial</h3>
                                <div className="detail-row"><strong>Business Name:</strong> <span>{selectedApplication.business_name || 'N/A'}</span></div>
                                <div className="detail-row"><strong>Vintage:</strong> <span>{selectedApplication.business_vintage} Years</span></div>
                                <div className="detail-row"><strong>Annual Income:</strong> <span>₹{parseFloat(selectedApplication.annual_income).toLocaleString()}</span></div>
                            </div>
                            <div className="detail-section">
                                <h3>💰 Loan Details</h3>
                                <div className="detail-row"><strong>Amount:</strong> <span>₹{parseFloat(selectedApplication.loan_amount).toLocaleString()}</span></div>
                                <div className="detail-row"><strong>Purpose:</strong> <span>{selectedApplication.purpose}</span></div>
                                <div className="detail-row"><strong>Tenure:</strong> <span>{selectedApplication.tenure_months} Months</span></div>
                                <div className="detail-row"><strong>Interest Rate:</strong> <span>{selectedApplication.interest_rate}%</span></div>
                                <div className="detail-row"><strong>EMI:</strong> <span>₹{calculateEMI(selectedApplication.loan_amount, selectedApplication.interest_rate, selectedApplication.tenure_months)}</span></div>
                                <div className="detail-row"><strong>Clearance Date:</strong> <span>{getClearanceDate(selectedApplication.application_date, selectedApplication.tenure_months)}</span></div>
                            </div>
                            <div className="detail-section">
                                <h3>🏦 Bank Details</h3>
                                <div className="detail-row"><strong>Account No:</strong> <span>{selectedApplication.bank_account_no}</span></div>
                                <div className="detail-row"><strong>IFSC Code:</strong> <span>{selectedApplication.ifsc_code}</span></div>
                            </div>
                            <div className="detail-section full-width">
                                <h3>Application Status</h3>
                                <div className="detail-row">
                                    <strong>Current Status:</strong>
                                    <span className={`status-badge status-${selectedApplication.status}`}>{selectedApplication.status}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
