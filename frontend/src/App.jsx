import { useState, useEffect } from 'react'

import './App.css'
const API = `http://${window.location.hostname}:8000/api`

function App() {
const[videos, setVideos] = useState([])
const[animes,setAnimes] = useState([])
const[animeEscolhido,setAnimeEscolhido] = useState(null)
const[videoTocando,setVideoTocando] = useState(null) 
const[videoEditando, setVideoEditando] = useState(null)
const[token, setToken] = useState(localStorage.getItem('token'))
const[tema, setTema] = useState(localStorage.getItem('tema') || 'claro')
const[modo, setModo] = useState('login')
const[busca, setBusca] = useState('')
const[erro, setErro] = useState('')
const[erroVideo, setErroVideo] = useState('')

useEffect(() => {
  document.documentElement.className = tema
  localStorage.setItem('tema',tema)
}, [tema])


useEffect(() => {
  if (!token) return
  const comPulseira = { headers: { Authorization: `Token ${token}` } }
  fetch(`${API}/videos/`, comPulseira).then(r => {
    if (r.ok) {
      r.json().then(setVideos)
    } else {
      sair()
    }
  })
  fetch(`${API}/animes/`, comPulseira).then(r => {
    if (r.ok) {
      r.json().then(setAnimes)
    } else{
      sair()
    }
  })

},[token])


function adicionarVideo(e) {
  e.preventDefault()
  const formulario = new FormData(e.target)
  const dados = Object.fromEntries(formulario)
  dados.animes = formulario.getAll('animes').map(id => parseInt(id))
  fetch(`${API}/videos/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json',  Authorization: `Token ${token}` },
    body: JSON.stringify(dados),
  }).then(r =>{
    if(r.ok){
      setErroVideo('')
      r.json().then(novo => setVideos([...videos, novo]))
    } else{
      setErroVideo('Nao deu para salvar o video. Confere se o titulo e o link estao certos')
    }
  })
}
function salvarEdicao(e, id) {
  e.preventDefault()
  const formulario = new FormData(e.target)
  const dados = Object.fromEntries(formulario)
  dados.animes = formulario.getAll('animes').map(id => parseInt(id))
  fetch(`${API}/videos/${id}/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json',  Authorization: `Token ${token}` },
    body: JSON.stringify(dados),
  }).then(r =>{
    if(r.ok){
      r.json().then(atualizado => {
        setVideos(videos.map(video => video.id === atualizado.id ? atualizado : video))
        setVideoEditando(null)
      })  
    } else{
      alert('Nao funcionou. Confere se o tipo e o anime estao certos')
    }
  })
}

function excluirVideo(id) {
  if (!confirm('Tem certeza que quer excluir esse video?')) return
  fetch(`${API}/videos/${id}/`,{
    method: 'DELETE',
    headers: { Authorization : `Token ${token}` },
  }).then(r => {
    if (r.ok) {
      setVideos(videos.filter(video => video.id !== id))
    } else {
      alert('Nao deu para excluir o video.')
    }
  })
}

function adicionarAnime(e) {
  e.preventDefault()
  const dados = Object.fromEntries(new FormData(e.target))
  if (!dados.duasCores){
    dados.cor2 = ''
  }
  fetch(`${API}/animes/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Token ${token}` },
    body: JSON.stringify(dados),
  }).then(r =>{
    if(r.ok){
      r.json().then(novo => setAnimes([...animes, novo]))
    } else{
      alert('Nao deu para salvar o Anime.')
    }
  })
}

function fazerLogin(e) {
  e.preventDefault()
  const dados = Object.fromEntries(new FormData(e.target))
  fetch(`${API}/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', },
    body: JSON.stringify(dados),
  }).then(r =>{
    if(r.ok){
      setErro('')
      r.json().then(resposta => {
         setToken(resposta.token)
         localStorage.setItem('token',resposta.token)
    })
    } else{
      setErro('Usuario ou senha errado.')
    }
  })
}

function criarConta(e) {
  e.preventDefault()
  const dados = Object.fromEntries(new FormData(e.target))
  fetch(`${API}/cadastro/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  }).then(r => {
    if (r.ok) {
      setErro('')
      fazerLogin(e)
    } else {
      r.json().then(resposta => setErro((resposta.password || resposta.username).join(' ')))
    }
  })
}

function sair() {
  setToken(null)
  localStorage.removeItem('token')
  setVideos([])
  setAnimes([])
  setModo('login')
}


const videosDoAnime = animeEscolhido === null ? videos : videos.filter(video => video.animes.includes(animeEscolhido))
const videosMostrados = videosDoAnime.filter(video =>
  video.titulo.toLowerCase().includes(busca.toLowerCase())
  || video.animes_nome.join(', ').toLowerCase().includes(busca.toLowerCase())
)
const tipos = ['Música','Opening','Explicação','Edit','Humor', 'Momentos épicos']
const tiposComVideo = tipos.filter(tipo => videosMostrados.some(video => video.tipo_display === tipo))
function fundoDoBotao(anime){
  if (!anime) return 'transparent'
  if (anime.cor2) {
    return `linear-gradient(90deg ,${anime.cor}, ${anime.cor2})`
  }else {
    return anime.cor
  }
}
  return (
    <div>
      <div className='topo'>
    <h1>Videoteca</h1>
    <div className='direita'>
    <button onClick={() => setTema(tema === 'claro' ? 'escuro' : 'claro')}>Tema</button>
    {token === null ? (
    <form onSubmit={modo === 'login' ? fazerLogin : criarConta} className='formulario'>
      <input name='username' placeholder='Usuário' />
      <input name='password' type='password' placeholder='Senha' />
      <button>{modo === 'login' ? 'Entrar' : 'Cadastrar'}</button>
      <button type='button' onClick={() => {
        setModo(modo === 'login' ? 'cadastro' : 'login')
        setErro('')
      }}>
        {modo === 'login' ? 'Criar conta' : 'Já tenho conta'}
      </button>
      {erro && <p className='erro'>{erro}</p>}
    </form>
    ) : (
        <div>
        <button onClick={sair}>Sair</button>
      </div>
    )}
    </div>
    </div>
    {token === null ? (
      <p className='vazio'>Entre para ver videos</p>
    ) : (
      <>
    <form onSubmit={adicionarVideo} className='formulario'>
      <input name='titulo' placeholder="Título" />
      <select name='tipo'>
        <option value="Edit">Edit</option>
        <option value="Musica">Música</option>
        <option value="Explained">Explicação</option>
        <option value="Humor">Humor</option>
        <option value="Opening">Opening</option>
        <option value="Momentosepicos">Momentos épicos</option>
      </select>
      <details className='caixinhas'>
  <summary>Animes</summary>
  {animes.map(anime => (
    <label key={anime.id}>
      <input type="checkbox" name="animes" value={anime.id} /> {anime.nome}
    </label>
  ))}
  </details>
      <input name='link' placeholder="link do Youtube" />
      <button>Adicionar</button>
      {erroVideo && <p className='erro'>{erroVideo}</p>}
    </form>
      <form onSubmit={adicionarAnime} className='formulario'>
        <input name='nome' placeholder='Nome do anime'></input>
        <input type="color" name="cor"  defaultValue="#d8b4fe"/>
        <label><input type="checkbox" name="duasCores" /> duas cores</label>
        <input type="color" name="cor2" defaultValue="#d8b4fe" />
        <button>Adicionar anime</button>
      </form>
      <div className={animeEscolhido === null ? 'filtros' : 'filtros escolhendo'}>
        <button onClick={() => setAnimeEscolhido(null)} className={animeEscolhido === null ? 'ativo' : ''}>Todos</button>
            {animes.map(anime => (
                  <button onClick={() => setAnimeEscolhido(anime.id)} 
                  key={anime.id} className={anime.id === animeEscolhido ? 'ativo' : ''} style={{ background: fundoDoBotao(anime) }}
                  >{anime.nome} 
                  </button>
                ))}
        </div>
      <input
        className='busca'
        placeholder='🔍 Buscar por título ou anime'
        value={busca}
        onChange={e => setBusca(e.target.value)}
      />  
      {videosMostrados.length === 0 && <p className='vazio'>Nenhum vídeo encontrado</p>}    
      {tiposComVideo.map(tipo => (
        <div key={tipo}>
          <h2>{tipo}</h2>
    <div className="lista-videos">
    {videosMostrados.filter(video => video.tipo_display === tipo).map(video => {
      const animeDoVideo = animes.find(anime => anime.id === video.animes[0])
      return (
      <div key={video.id} className="video-card" style={{ background: `linear-gradient(var(--card), var(--card)) padding-box, ${fundoDoBotao(animeDoVideo)} border-box` }}>
          {videoTocando === video.id ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.youtube_id}?autoplay=1`}
              allow="autoplay"
              allowFullScreen
            ></iframe>
          ) : (
            <img
              src={`https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`}
              onClick={() => setVideoTocando(video.id)}
            />
          )}
        <div className="video-info">
          {videoEditando === video.id ? (
          <form onSubmit={(e) => salvarEdicao(e, video.id)}>
            <select name='tipo' defaultValue={video.tipo}>
              <option value="Edit">Edit</option>
              <option value="Musica">Música</option>
              <option value="Explained">Explicação</option>
              <option value="Humor">Humor</option>
              <option value="Momentosepicos">Momentos épicos</option>
              <option value="Opening">Opening</option>
            </select>
            <details className='caixinhas'>
            <summary>Animes</summary>
            {animes.map(anime => (
              <label key={anime.id}>
                <input type="checkbox" name="animes" value={anime.id} defaultChecked={video.animes.includes(anime.id)} /> {anime.nome}
              </label>
            ))}
          </details>
            <button> Salvar</button>
            <button type='button' onClick={ () => setVideoEditando(null)}>Cancelar</button>
          </form>
          ) : (
            <>
        <p className="titulo"> {video.titulo} </p>
        <p className="detalhes"> {video.tipo_display} | {video.animes_nome.join(', ')} </p>
        <div className='acoes'>
          <button onClick={() => setVideoEditando(video.id)}>Editar</button>
            <button className='perigo' onClick={() => excluirVideo(video.id)}>Excluir</button>
        </div>
        </>
          )}
        </div>
      </div>
      )
    })}
    </div>
        </div>
      ))}
      </>
    )}
    </div>
  )
}

export default App
