const users = [
  {
    email: 'tester@example.com',
    password: 'Test123!',
    role: 'Tester'
  },
  {
    email: 'manager@example.com',
    password: 'Manager123!',
    role: 'Manager'
  }
];

function authenticate(email, password) {
  return users.find((user) => user.email === email && user.password === password) || null;
}

function toSessionUser(user) {
  return {
    email: user.email,
    role: user.role
  };
}

module.exports = {
  authenticate,
  toSessionUser
};
