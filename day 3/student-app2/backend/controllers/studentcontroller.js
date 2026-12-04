// GET - Get all students
const getStudents = (req, res) => {
    res.json([
        {
            id: 1,
            name: "Rahul",
            age: 21,
            course: "BCA"
        },
        {
            id: 2,
            name: "Priya",
            age: 22,
            course: "BBA"
        }
    ]);
};

// POST - Add a student
const addStudent = (req, res) => {
    const student = req.body;

    res.status(201).json({
        message: "Student added successfully!",
        student: student
    });
};

// PUT - Update a student
const updateStudent = (req, res) => {
    const studentId = req.params.id;

    res.json({
        message: "Student updated successfully!",
        studentId: studentId
    });
};

// DELETE - Delete a student
const deleteStudent = (req, res) => {
    const studentId = req.params.id;

    res.json({
        message: "Student deleted successfully!",
        studentId: studentId
    });
};

// Export all controller functions
module.exports = {
    getStudents,
    addStudent,
    updateStudent,
    deleteStudent
};
