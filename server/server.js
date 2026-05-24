require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db")

const destinationRoutes = require('./routes/destinationRoutes');
const contactRoutes = require('./routes/contactRoutes');

connectDB();

const app = express();

app.use(express.json());
app.use(cors());

app.use('/api/destinations',destinationRoutes);
app.use('/api/contact',contactRoutes);

// just to confirm server is alive

app.get('/',(req,res)=>{
    res.json({messge: "Travel API is running"});
});


const PORT = process.env.PORT

app.listen(PORT,()=>{
    console.log(`Server running at PORT ${PORT}`)
}); 