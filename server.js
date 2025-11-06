const express = require("express");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const Donor = require("./models/Donor");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

mongoose.connect("mongodb://localhost:27017/bloodbank");

app.post("/donor", async (req, res) => {
  const donor = new Donor(req.body);
  await donor.save();
  res.send({ message: "Donor saved!" });
});

app.post("/receiver", async (req, res) => {
  const { name, bloodGroup, contact } = req.body;
  const matchingDonors = await Donor.find({ bloodGroup });

  // Send email
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.PASS,
    },
  });

  for (const donor of matchingDonors) {
    await transporter.sendMail({
      from: process.env.EMAIL,
      to: donor.contact,
      subject: "Blood Donation Request",
      text: `Hello ${donor.name}, ${name} needs your blood group (${bloodGroup}). Please contact: ${contact}`,
    });
  }

  res.send({ message: "Emails sent to matching donors!" });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
