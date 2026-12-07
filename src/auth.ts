import { Router } from "express";
import bycrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {pool} from "./db";


export const authRouter = Router();

authRouter.post("/register", async(req, res) => {

    const {email, password} = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || password.length < 8) {
        res.status(400).json({error: "Email and password of 8+ characters required"});
        return;
    }


    const passwordHash = await bycrypt.hash(password, 10);

    try {

        const {rows} = await pool.query(

            `INSERT INTO users (email, password_hash) VALUES($1, $2) RETURNING id, email` , [email.toLowerCase(), passwordHash]



        );

        res.status(201).json(rows[0]);




    } catch (err: any) {

        if (err.code === "23505") {
            res.status(409).json({error: "Email already registered"});
            return;
        }

        throw err;



    }



})


authRouter.post("/login", async(req, res) => {

    const {email, password} = req.body ?? {};

    if (typeof email != "string" || typeof password !== "string") {
        res.status(400).json({error:"Email and password reqiored"});
        return;
    }

    const {rows} = await pool.query (`SELECT id, email, password_hash FROM users WHERE email = $1`, [email.toLowerCase()]);
    const user = rows[0];
    const ok = user && (await bycrypt.compare(password, user.password_hash));

    if(!ok) {
        res.status(401).json({error: "Invlaid email or ppasswprd"});
        return;

    }

    const token = jwt.sign({sub:user.id}, process.env.JWT_SECRET!, {expiresIn: "7d"});
    res.json({token})



})