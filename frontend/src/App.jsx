import { useState, useEffect } from 'react'
import './App.css'
 
const App = () => {
  const [aiheet, setAiheet] = useState([])
  const [selectedAihe, setSelectedAihe] = useState(null)
  const [top10, setTop10] = useState([])
  const [kysymykset, setKysymykset] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [endTime, setEndTime] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [userName, setUserName] = useState("")

  useEffect(() => {
    fetch('/api/aiheet')
      .then(response => response.json())
      .then(data => setAiheet(data))
  }, [])

  useEffect(() => {
    if (selectedAihe) {
    fetch(`/api/vastaukset/${selectedAihe.id}`)
      .then(response => response.json())
      .then(data => setTop10(Array.isArray(data) ? data : []))
    }
  }, [selectedAihe])

  const startTietovisa = () => {
    if (!selectedAihe) return
    fetch(`/api/kysymykset/${selectedAihe.id}`)
      .then(response => response.json())
      .then(data => {
        setKysymykset(data)
        setCurrentQuestion(0)
        setScore(0)
        setStartTime(new Date().getTime())
        setEndTime(null)
      })
  }

  const answerQuestion = (option) => {
    if (option === kysymykset[currentQuestion].vaihtoehdot[kysymykset[currentQuestion].oikea_index]) {
      setScore(score + 1)
    }
    if (currentQuestion + 1 < kysymykset.length) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      const timeTaken = Math.floor((new Date().getTime() - startTime) / 1000)
      setEndTime(timeTaken)
      setShowForm(true)
    }
  }

  const saveResult = () => {
    if (!selectedAihe) return
    fetch('/api/vastaukset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        aiheId: selectedAihe.id,
        kayttajanimi: userName,
        vastausaika: endTime,
        oikeatvastaukset: score
      })
    }).then(() => {
      setShowForm(false)
      setSelectedAihe(null)
      setKysymykset([])
      setCurrentQuestion(0)
      setScore(0)
      setUserName("")
    })
  }

  return (
    <div>
      <h1>Tietovisa</h1>
      
      {!selectedAihe && (
      <div>
        <h2>Valitse aihe</h2>
        <ul>
          {aiheet.map(aihe => (
            <li key={aihe.id}>
              <button onClick={() => setSelectedAihe(aihe)}>{aihe.nimi}</button>
            </li>
          ))}
        </ul>
      </div>
      )}

      {selectedAihe && !kysymykset.length && !showForm && (
        <div>
          <h2>TOP-10 tulokset ({selectedAihe.nimi})</h2>
          <ul className="top10">
            {top10.map((tulos, i) => (
              <li key={i}>
                {tulos.kayttajanimi} - {tulos.oikeatvastaukset} oikein ({tulos.vastausaika}s)
              </li>
            ))}
          </ul>
          <button onClick={startTietovisa}>Aloita</button>
        </div>
      )}

      {kysymykset.length > 0 && currentQuestion < kysymykset.length && (
        <div>
          <h2>Kysymys {currentQuestion+1}/10</h2>
          <p>{kysymykset[currentQuestion].kysymys}</p>
          <ul>
            {kysymykset[currentQuestion].vaihtoehdot.map((option, i) => (
              <li key={i}>
                <button onClick={() => answerQuestion(option)}>{option}</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showForm && (
        <div>
          <input 
            value={userName} 
            onChange={e => setUserName(e.target.value)} 
            placeholder="Käyttäjänimi" />
          <button onClick={saveResult}>Tallenna</button>
        </div>
      )}
    </div>
  )
}

export default App