const {z} = require("zod");

const signupSchema = z.object({
    name:z.string().trim().min(1,"Name is required"),
    email:z.string().trim().email("Invalid email format"),
    password: z.string().min(6,"Password must have 6 characters")
});

const loginSchema = z.object({
    email:z.string().trim().email("Invalid email format"),
    password: z.string().min(6,"Password must have 6 characters")
});

module.exports = {signupSchema, loginSchema};
