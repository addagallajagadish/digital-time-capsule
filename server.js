const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const filePath = path.join(__dirname, "capsules.json");



const readCapsules = () => {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
};


const writeCapsules = (data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};



app.post("/create", (req, res) => {
    const { user, message, openDate } = req.body;

    if (!user || !message || !openDate) {
        return res.status(400).json({ message: "All fields required" });
    }

    const capsules = readCapsules();

    const newCapsule = {
        id: Date.now().toString(),
        user,
        message,
        openDate: new Date(openDate)
    };

    capsules.push(newCapsule);
    writeCapsules(capsules);

    res.json({
        message: "Capsule created successfully!",
        capsule: newCapsule
    });
});



app.get("/open/:id", (req, res) => {
    const capsules = readCapsules();
    const capsule = capsules.find(c => c.id === req.params.id);

    if (!capsule) {
        return res.status(404).json({ message: "Capsule not found" });
    }

    const currentDate = new Date();
    const openDate = new Date(capsule.openDate);

    if (currentDate < openDate) {
        return res.json({
            message: "Capsule is locked!",
            openDate: openDate
        });
    }

    res.json({
        message: "Capsule opened!",
        user: capsule.user,
        secretMessage: capsule.message
    });
});



app.get("/all", (req, res) => {
    const capsules = readCapsules();
    res.json(capsules);
});


app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});