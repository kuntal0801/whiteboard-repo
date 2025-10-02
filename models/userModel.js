const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validator = require("validator");

// schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxLength: 200,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

userSchema.statics.register = async function (name, email, password) {
  try {
    // validations
    if (!validator.isEmail(email)) {
      throw new Error("Invalid email format");
    }
    if (
      !validator.isStrongPassword(password, {
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
      })
    ) {
      throw new Error(
        "Password is not strong enough. It should be at least 8 characters long and include at least one lowercase letter, one uppercase letter, one number, and one symbol."
      );
    }

    // Generate salt
    const salt = await bcrypt.genSalt(10);
    // Hash password using the salt
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user with hashed password
    const newUser = new this({ name, email, password: hashedPassword });

    // Save the user to the database
    await newUser.save();
    return newUser;
  } catch (error) {
    throw new Error("Error registering user: " + error.message);
  }
};

userSchema.statics.login = async function (email, password) {
  try {
    const user = await this.findOne({ email }); // find user by email
    if (!user) {
      throw new Error("Invalid login credentials");
    }
    // Compare the provided password with the stored hashed password
    const isPassword = await bcrypt.compare(password, user.password);
    if(!isPassword){
        throw new Error("Invalid login credentials");
    }
    return user;
  } catch (error) {
    throw new Error("Error logging in user: " + error.message);
  }
};

userSchema.statics.getUser = async function (email) {
  try {
    const user = await this.findOne({email}); // finds user by email
    return user; // return the user
  } catch (error) {
    throw new Error("Error fetching user: " + error.message);
  }
};

const userModel = mongoose.model("User", userSchema);
module.exports = userModel;
