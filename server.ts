import express from "express";
import { pool } from "./db.ts";
import bcrypt from "bcryptjs";
 import cors from "cors";
 import jwt from "jsonwebtoken";
 import type { Request, Response, NextFunction } from "express";

const VALID_STATUSES = ["Applied", "Interview", "Offer", "Rejected"];


function requireAuth(req: Request, res: Response, next: NextFunction){
  const header=req.headers.authorization;
  if(!header || !header.startsWith("Bearer "))
  {
    res.status(401).json({error: "Missing token"});
    return;
  }
  const token=header.split(" ")[1];
  try{
  const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: number };
  res.locals.userId = payload.userId;
  next();
  }
  catch{
  res.status(401).json({ error: "Invalid or expired token" });

  }

}

const app = express();
 app.use(cors({ origin: process.env.CLIENT_URL ?? "http://localhost:5173" }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello from my server!");
});

app.get("/applications", requireAuth, async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM applications WHERE user_id = $1 ORDER BY id",
    [res.locals.userId]
  );
  res.json(result.rows);
});


app.post("/applications", requireAuth, async (req, res) => {
  const { company, role } = req.body; // not null values in database
  const userId=res.locals.userId;

  if(!userId || !company || !role)
  {
    res.status(400).json({error : "There appears to be some missing information"});
    return ;
  }
  try{
  const result = await pool.query(
    "INSERT INTO applications (user_id, company, role) VALUES ($1, $2, $3) RETURNING *",
    [userId, company, role]
  );
  res.status(201).json(result.rows[0]);
}
  catch(err:any)
  {
    if(err.code==="23503"){
      res.status(400).json({ error: "User not found" });
      return;
    }
    console.error(err);
    res.status(500).json({error:"Something went wrong "});
  }
});



app.patch("/applications/:id",requireAuth, async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
  res.status(400).json({ error: "Invalid id" });
  return;
}

  const { status } = req.body;

  if(!VALID_STATUSES.includes(status))
  {
    res.status(400).json({error : "Invalid status"});
    return;
  }

  const result = await pool.query(
    "UPDATE applications SET status = $1 WHERE id = $2  AND user_id = $3 RETURNING *",
    [status, id,res.locals.userId]
  );
  if (result.rowCount === 0) {
    res.status(404).json({ error: "Application not found" });
    return;
  }
  res.json(result.rows[0]);

});

app.delete("/applications/:id",requireAuth,async (req,res) =>{
  const id=Number(req.params.id);
  if (!Number.isInteger(id)) {
  res.status(400).json({ error: "Invalid id" });
  return;
}
  const result =await pool.query("DELETE FROM applications WHERE id=$1 AND user_Id=$2",[id,res.locals.userId]);
  if(result.rowCount===0)
  {
    res.status(404).json({error : "Failed to Delete"});
    return;
  }
  res.status(204).send();
}
);

app.get("/applications/:id",requireAuth,async (req,res)=>{
  const id=Number(req.params.id);
  if (!Number.isInteger(id)) {
  res.status(400).json({ error: "Invalid id" });
  return;
}
const result = await pool.query("SELECT * FROM applications WHERE id = $1 AND user_id = $2", [id, res.locals.userId]);  
if(result.rowCount===0)
  {
    res.status(404).json({error : "NO application with this id"});
    return;
  }
  res.status(200).json(result.rows[0]);
})





app.post("/register", async (req,res)=>{
  const {name,email,password}=req.body;
  if(!name || !email || !password)
  {
    res.status(400).json({error : "There appears to be some missing information"});
    return ;
  }
  try{
    const hash = await bcrypt.hash(password, 10);
    const result=await pool.query("INSERT INTO users (name, email ,password_hash) VALUES ($1,$2,$3) RETURNING id,name,email",
    [name,email,hash]
  );
  res.status(201).json(result.rows[0]);
  }
  catch(err:any)
  {
    if(err.code==="23505")
    {
      res.status(409).json({error:"Email already registered"});
      return;
    }
    console.error(err);
    res.status(500).json({error:"Something went wrong "});
  }
})

app.post("/login", async (req,res)=>{
  const {email,password}=req.body;
  if(!email || !password)
  {
    res.status(400).json({error : "There appears to be some missing information"});
    return ;
  }
    const result=await pool.query("SELECT * FROM users WHERE email = $1",
    [email]
  );
  if(result.rowCount==0)
  {
    res.status(401).json({error : "Invalid email or password"});
    return;
  }
  const user = result.rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if(!ok)
  {
    res.status(401).json({error : "Invalid email or password"});
    return;
  }
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "1d" });
res.json({ token, user: { id: user.id, name: user.name, email: user.email } });  
  
})



app.use((err: any, req: any, res: any, next: any) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});
const PORT = Number(process.env.PORT ?? 3000);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});