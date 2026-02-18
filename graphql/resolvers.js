const User = require("../models/User");
const Employee = require("../models/Employee");
const jwt = require("jsonwebtoken");

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2MB limit for base64 images

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
  );
};

const resolvers = {
  Query: {
    // Login - allows username or email with password
    login: async (_, { usernameOrEmail, password }) => {
      try {
        const user = await User.findOne({
          $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }],
        });

        if (!user) {
          throw new Error("Invalid login credentials. User not found.");
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
          throw new Error("Invalid login credentials. Wrong password.");
        }

        const token = generateToken(user);
        return { token, user };
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Get all employees
    getAllEmployees: async (_, __, context) => {
      try {
        if (!context.user) {
          throw new Error("Authentication required. Please login.");
        }
        return await Employee.find();
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Search employee by ID
    getEmployeeById: async (_, { eid }, context) => {
      try {
        if (!context.user) {
          throw new Error("Authentication required. Please login.");
        }

        const employee = await Employee.findById(eid);
        if (!employee) {
          throw new Error(`Employee with ID ${eid} not found.`);
        }
        return employee;
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Search employee by designation or department
    searchEmployeeByDesignationOrDepartment: async (
      _,
      { designation, department },
      context
    ) => {
      try {
        if (!context.user) {
          throw new Error("Authentication required. Please login.");
        }

        if (!designation && !department) {
          throw new Error(
            "Please provide at least a designation or department to search."
          );
        }

        const filter = {};
        if (designation) filter.designation = new RegExp(designation, "i");
        if (department) filter.department = new RegExp(department, "i");

        const employees = await Employee.find({
          $or: Object.entries(filter).map(([key, value]) => ({
            [key]: value,
          })),
        });

        return employees;
      } catch (error) {
        throw new Error(error.message);
      }
    },
  },

  Mutation: {
    // Signup - create new user account
    signup: async (_, { username, email, password }) => {
      try {
        // Check for existing user
        const existingUser = await User.findOne({
          $or: [{ username }, { email }],
        });
        if (existingUser) {
          if (existingUser.username === username) {
            throw new Error("Username already exists.");
          }
          throw new Error("Email already registered.");
        }

        // Validate password strength
        if (password.length < 6) {
          throw new Error("Password must be at least 6 characters long.");
        }

        const user = new User({ username, email, password });
        await user.save();
        return user;
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Add new employee
    addEmployee: async (_, args, context) => {
      try {
        if (!context.user) {
          throw new Error("Authentication required. Please login.");
        }

        // Validate salary
        if (args.salary < 1000) {
          throw new Error("Salary must be at least 1000.");
        }

        // Validate gender
        if (!["Male", "Female", "Other"].includes(args.gender)) {
          throw new Error("Gender must be Male, Female, or Other.");
        }

        // Validate email format
        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(args.email)) {
          throw new Error("Please provide a valid email address.");
        }

        // Check for duplicate email
        const existingEmployee = await Employee.findOne({ email: args.email });
        if (existingEmployee) {
          throw new Error("An employee with this email already exists.");
        }

        // Validate photo size if provided (base64 stored directly)
        if (args.employee_photo) {
          const sizeInBytes = Buffer.byteLength(args.employee_photo, "utf8");
          if (sizeInBytes > MAX_PHOTO_SIZE) {
            throw new Error(
              "Employee photo exceeds 2MB limit. Please use a smaller image."
            );
          }
        }

        const employee = new Employee({ ...args });
        await employee.save();
        return employee;
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Update employee by ID
    updateEmployee: async (_, { eid, ...updates }, context) => {
      try {
        if (!context.user) {
          throw new Error("Authentication required. Please login.");
        }

        const employee = await Employee.findById(eid);
        if (!employee) {
          throw new Error(`Employee with ID ${eid} not found.`);
        }

        // Validate salary if being updated
        if (updates.salary !== undefined && updates.salary < 1000) {
          throw new Error("Salary must be at least 1000.");
        }

        // Validate gender if being updated
        if (
          updates.gender &&
          !["Male", "Female", "Other"].includes(updates.gender)
        ) {
          throw new Error("Gender must be Male, Female, or Other.");
        }

        // Validate email if being updated
        if (updates.email) {
          const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
          if (!emailRegex.test(updates.email)) {
            throw new Error("Please provide a valid email address.");
          }
          const existingEmployee = await Employee.findOne({
            email: updates.email,
            _id: { $ne: eid },
          });
          if (existingEmployee) {
            throw new Error("An employee with this email already exists.");
          }
        }

        // Validate photo size if being updated
        if (updates.employee_photo) {
          const sizeInBytes = Buffer.byteLength(updates.employee_photo, "utf8");
          if (sizeInBytes > MAX_PHOTO_SIZE) {
            throw new Error(
              "Employee photo exceeds 2MB limit. Please use a smaller image."
            );
          }
        }

        // Remove undefined fields
        Object.keys(updates).forEach(
          (key) => updates[key] === undefined && delete updates[key]
        );

        const updatedEmployee = await Employee.findByIdAndUpdate(
          eid,
          { $set: updates },
          { new: true, runValidators: true }
        );

        return updatedEmployee;
      } catch (error) {
        throw new Error(error.message);
      }
    },

    // Delete employee by ID
    deleteEmployee: async (_, { eid }, context) => {
      try {
        if (!context.user) {
          throw new Error("Authentication required. Please login.");
        }

        const employee = await Employee.findByIdAndDelete(eid);
        if (!employee) {
          throw new Error(`Employee with ID ${eid} not found.`);
        }

        return {
          message: `Employee ${employee.first_name} ${employee.last_name} deleted successfully.`,
        };
      } catch (error) {
        throw new Error(error.message);
      }
    },
  },
};

module.exports = resolvers;
