// src/configDB.js
import sqlite3 from 'sqlite3';

export async function openDb() {
  // Usando importação dinâmica que funciona com qualquer versão
  const { open } = await import('sqlite');
  
  const db = await open({
    filename: './database.db',
    driver: sqlite3.Database
  });
  
  return db;
}