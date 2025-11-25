const { query } = require('../utils/database');
const { sanitize } = require('../utils/helpers');

// Get all companies
const getCompanies = async (req, res) => {
  try {
    const companies = await query(
      'SELECT * FROM companies ORDER BY created_at DESC'
    );
    res.json({ companies });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ error: 'Failed to get companies' });
  }
};

// Create company
const createCompany = async (req, res) => {
  try {
    const { companyName, companyOwner, companyEmail } = req.body;

    const result = await query(
      'INSERT INTO companies (company_name, company_owner, company_email, super_admin_id) VALUES (?, ?, ?, ?)',
      [sanitize(companyName), sanitize(companyOwner), sanitize(companyEmail), req.user.id]
    );

    const companies = await query('SELECT * FROM companies WHERE id = ?', [result.insertId]);
    res.status(201).json({ company: companies[0] });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({ error: 'Failed to create company' });
  }
};

// Update company
const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { companyName, companyEmail } = req.body;

    const updates = [];
    const params = [];

    if (companyName) {
      updates.push('company_name = ?');
      params.push(sanitize(companyName));
    }

    if (companyEmail) {
      updates.push('company_email = ?');
      params.push(sanitize(companyEmail));
    }

    if (updates.length > 0) {
      params.push(id);
      await query(`UPDATE companies SET ${updates.join(', ')} WHERE id = ?`, params);
    }

    const companies = await query('SELECT * FROM companies WHERE id = ?', [id]);
    res.json({ company: companies[0] });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
};

// Delete company
const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM companies WHERE id = ?', [id]);
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
};

module.exports = {
  getCompanies,
  createCompany,
  updateCompany,
  deleteCompany
};

