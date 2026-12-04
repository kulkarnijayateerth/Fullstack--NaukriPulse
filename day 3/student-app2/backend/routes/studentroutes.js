const express = require("express");
const router = express.Router();

// Import controller functions
const {
    getStudents,
    addStudent,
    updateStudent,
    deleteStudent
} = require("../controllers/studentcontroller");

// Define routes
router.get("/", getStudents);
router.post("/", addStudent);
router.put("/:id", updateStudent);
router.delete("/:id", deleteStudent);

// Export router
module.exports = router;
