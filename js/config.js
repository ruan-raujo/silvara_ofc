/* ============================================================
   LEWOLYTA — Configuração do Supabase
   Preencha com os dados do SEU projeto Supabase
   (Project Settings → API, no painel do Supabase).
   ============================================================ */

const SUPABASE_URL = 'sb_publishable_-_oIoag2ZZ6gs-NQXcuIhQ_L1GA2_Ar';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjb3N0dHl0cnRjYWNvcWFkdXZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2OTA5MjMsImV4cCI6MjEwMTI2NjkyM30.P4ufPweFOWsSchWpGS2VIuxg0hR2fH6jYi6tNLzkUAo';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
