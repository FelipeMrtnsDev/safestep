import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import passport from 'passport';

const app = express();

app.use(express.json());
app.use(passport.initialize());


app.get('/', (req, res) => {
  res.send('API de agendamentos de serviços funcionando!');
});

export { app };