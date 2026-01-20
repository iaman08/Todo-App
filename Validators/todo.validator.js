const zod = require("zod");

const createTodo = zod.object({
    title: zod.string().trim().min(1,"Title is required"),
    description: zod.string().trim().optional()
});

const updateTodo = zod.object({
    id: zod.string()
})

module.exports = { createTodo,updateTodo };