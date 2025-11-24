require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const express = require('express')
const cors = require('cors')

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const app = express()
app.use(express.static('dist'))
app.use(express.json())
app.use(cors())

app.get('/api/aiheet', async (request, response) => {
  const {data} = await supabase
  .from('aiheet')
  .select('*')
  response.json(data)
});

app.get('/api/kysymykset/:aiheId', async (request, response) => {
  const aiheId = request.params.aiheId
  const {data} = await supabase
    .from('kysymykset')
    .select('*')
    .eq('aihe_id', aiheId)
  const randomized = data.sort(() => Math.random() - 0.5).slice(0, 10)
  response.json(randomized)
});

app.post('/api/vastaukset', async (request, response) => {
  const {aiheId, kayttajanimi, vastausaika, oikeatvastaukset} = request.body
  const {data} = await supabase
  .from('vastaukset')
  .insert({aihe_id: aiheId, kayttajanimi, vastausaika, oikeatvastaukset})
  .select()
  response.json(data)
});

app.get('/api/vastaukset/:aiheId', async (request, response) => {
  const aiheId = request.params.aiheId
  const {data} = await supabase
    .from('vastaukset')
    .select('*')
    .eq('aihe_id', aiheId)
    .order('oikeatvastaukset', {ascending: false})
    .order('vastausaika', {ascending: true})
    .limit(10)
  response.json(data)
});

app.get('/api/connectionCheck', (request, response) => {
  response.json({status: "ok", message: "connected"});
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})