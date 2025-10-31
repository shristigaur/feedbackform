import React, { useEffect, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'feedback-form-v1'
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

function loadLocal() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		return raw ? JSON.parse(raw) : []
	} catch {
		return []
	}
}

function saveLocal(items) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export default function App() {
	const [items, setItems] = useState([])
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [message, setMessage] = useState('')
	const [rating, setRating] = useState(5)
	const [error, setError] = useState('')

	// Load from backend, fallback to localStorage
	useEffect(() => {
		let cancelled = false
		fetch(`${API_BASE}/api/feedback`)
			.then((r) => {
				if (!r.ok) throw new Error('Network error')
				return r.json()
			})
			.then((data) => {
				if (!cancelled) setItems(data)
			})
			.catch(() => {
				// fallback
				setItems(loadLocal())
			})
		return () => {
			cancelled = true
		}
	}, [])

	// keep local cache in sync for offline/export
	useEffect(() => saveLocal(items), [items])

	async function onSubmit(e) {
		e.preventDefault()
		if (!message.trim()) return setError('Please write some feedback')
		const payload = {
			name: name.trim() || 'Anonymous',
			email: email.trim() || null,
			message: message.trim(),
			rating: Number(rating),
		}

		try {
			const res = await fetch(`${API_BASE}/api/feedback`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			})
			if (!res.ok) throw new Error('Server error')
			const created = await res.json()
			setItems((s) => [created, ...s])
		} catch (err) {
			// fallback: store locally with generated id
			const entry = {
				id: Date.now().toString(36),
				...payload,
				at: new Date().toISOString(),
			}
			setItems((s) => [entry, ...s])
		}

		setName('')
		setEmail('')
		setMessage('')
		setRating(5)
		setError('')
	}

	async function remove(id) {
		// try backend first
		try {
			const res = await fetch(`${API_BASE}/api/feedback/${id}`, { method: 'DELETE' })
			if (res.ok) {
				setItems((s) => s.filter((x) => x.id !== id))
				return
			}
		} catch {
			// ignore
		}
		// fallback to local
		setItems((s) => s.filter((x) => x.id !== id))
	}

	function exportJson() {
		const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'feedback.json'
		a.click()
		URL.revokeObjectURL(url)
	}

	function importJson(e) {
		const f = e.target.files?.[0]
		if (!f) return
		const reader = new FileReader()
		reader.onload = () => {
			try {
				const parsed = JSON.parse(String(reader.result))
				if (Array.isArray(parsed)) setItems(parsed.concat(items))
			} catch (err) {
				setError('Invalid JSON')
			}
		}
		reader.readAsText(f)
	}

	return (
		<div className="feedback-root">
			<header className="top">
				<h1>Feedback</h1>
				<p className="lead">We value your input — quick form with rating and optional contact.</p>
			</header>

			<main className="grid">
				<section className="card form">
					<form onSubmit={onSubmit}>
						<label>
							Name (optional)
							<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
						</label>

						<label>
							Email (optional)
							<input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
						</label>

						<label>
							Message
							<textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Share your thoughts"></textarea>
						</label>

						<label>
							Rating: {rating}
							<input type="range" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} />
						</label>

						<div className="actions">
							<button className="btn primary" type="submit">Send feedback</button>
							<button type="button" className="btn" onClick={() => { setName(''); setEmail(''); setMessage(''); setRating(5); setError('') }}>Reset</button>
						</div>
						{error && <div className="error">{error}</div>}
					</form>
				</section>

				<aside className="card list">
					<div className="list-header">
						<h2>Submissions ({items.length})</h2>
						<div className="tools">
							<button className="btn" onClick={exportJson}>Export</button>
							<label className="import">
								Import
								<input type="file" accept="application/json" onChange={importJson} />
							</label>
						</div>
					</div>

					<ul className="items">
						{items.map((it) => (
							<li key={it.id} className="item">
								<div className="meta">
									<strong>{it.name}</strong>
									<span className="rating">{it.rating}★</span>
								</div>
								<div className="msg">{it.message}</div>
								<div className="meta foot">
									<small className="time">{new Date(it.at).toLocaleString()}</small>
									<div>
										{it.email && <a href={`mailto:${it.email}`} className="email">{it.email}</a>}
										<button className="btn small" onClick={() => remove(it.id)}>Remove</button>
									</div>
								</div>
							</li>
						))}
					</ul>
				</aside>
			</main>

			<footer className="foot">
				<small>Local demo — data stored in localStorage</small>
			</footer>
		</div>
	)
}

