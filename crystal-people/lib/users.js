// Hardcoded demo users (the brief says no auth system is needed).
export const PASSWORD = 'demo123';

const names = [
  'Aarav Sharma', 'Priya Das', 'Rohan Gupta', 'Ananya Sen', 'Vikram Singh',
  'Sneha Roy', 'Arjun Mehta', 'Kavya Nair', 'Rahul Verma', 'Ishita Bose',
  'Aditya Kumar', 'Meera Iyer', 'Sourav Ghosh', 'Pooja Patel', 'Nikhil Jain',
  'Riya Chatterjee', 'Karan Malhotra', 'Divya Reddy', 'Amit Paul', 'Neha Kapoor',
];

export const EMPLOYEES = names.map((name, i) => ({
  id: `emp${String(i + 1).padStart(2, '0')}`,
  name,
  role: 'employee',
}));

export const MANAGER = { id: 'manager', name: 'Team Manager', role: 'manager' };

export const findUser = (id) => [MANAGER, ...EMPLOYEES].find((u) => u.id === id);
