import { useEffect, useMemo, useState } from 'react';
import { Armchair, ArrowUpRight, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, LayoutDashboard, MapPin, Plus, Search, Settings2, Users, X, Zap } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);
const dateLabel = value => new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

function App() {
  const [page, setPage] = useState('overview');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ rooms: 0, bookings: 0, pending: 0, confirmed: 0, upcoming: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function refresh() {
    try {
      const [r, b, d] = await Promise.all([request('/rooms'), request('/bookings'), request('/dashboard')]);
      setRooms(r); setBookings(b); setStats(d);
      if (!selectedRoom && r.length) setSelectedRoom(r[0]._id);
      setError('');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer); }, [notice]);

  const filteredRooms = useMemo(() => rooms.filter(room => `${room.name} ${room.location} ${room.amenities.join(' ')}`.toLowerCase().includes(search.toLowerCase())), [rooms, search]);
  const filteredBookings = useMemo(() => bookings.filter(b => (status === 'All' || b.status === status) && `${b.bookedBy} ${b.purpose} ${b.room?.name || ''}`.toLowerCase().includes(search.toLowerCase())), [bookings, status, search]);

  async function submitBooking(event) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    try {
      await request('/bookings', { method: 'POST', body: JSON.stringify({ room: selectedRoom, bookedBy: form.get('bookedBy'), email: form.get('email'), purpose: form.get('purpose'), startAt: new Date(form.get('startAt')).toISOString(), endAt: new Date(form.get('endAt')).toISOString(), attendees: Number(form.get('attendees')) }) });
      setShowModal(false); setNotice('Your booking request has been added.'); await refresh();
    } catch (e) { setError(e.message); }
  }
  async function changeStatus(id, nextStatus) {
    try { await request(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) }); setNotice(`Booking ${nextStatus.toLowerCase()}.`); await refresh(); }
    catch (e) { setError(e.message); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Armchair size={21}/></div><span>roomly<span className="brand-dot">.</span></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>
        <button className={page === 'overview' ? 'nav-item active' : 'nav-item'} onClick={() => { setPage('overview'); setSearch(''); }}><LayoutDashboard size={18}/> Overview</button>
        <button className={page === 'rooms' ? 'nav-item active' : 'nav-item'} onClick={() => { setPage('rooms'); setSearch(''); }}><Armchair size={18}/> Explore spaces</button>
        <button className={page === 'bookings' ? 'nav-item active' : 'nav-item'} onClick={() => { setPage('bookings'); setSearch(''); }}><CalendarDays size={18}/> Bookings <span className="nav-count">{stats.pending}</span></button>
      </nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><strong>Need a hand?</strong><p>Make the most of your workspace.</p><button onClick={() => setNotice('Contact your workspace administrator for help.')}>Get support <ArrowUpRight size={14}/></button></div><div className="profile"><div className="avatar">AD</div><div><strong>Alex Morgan</strong><small>Workspace admin</small></div><ChevronDown size={16}/></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>{page === 'overview' ? 'Overview' : page === 'rooms' ? 'Explore spaces' : 'Bookings'}</b></div><div className="top-actions"><span className="today"><CalendarDays size={15}/> {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span><button className="avatar small">AM</button></div></header>
      <div className="content">
        {error && <div className="alert error"><span>{error}</span><button onClick={() => setError('')}><X size={16}/></button></div>}
        {notice && <div className="alert success"><Check size={16}/>{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}
        {page === 'overview' && <>
          <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> YOUR WORKSPACE AT A GLANCE</div><h1>Make room for<br/><em>great work.</em></h1><p className="subheading">Find the right space, bring people together, and make every meeting count.</p></div><button className="primary-btn" onClick={() => setShowModal(true)}><Plus size={18}/> New booking</button></section>
          <section className="stats-grid">
            <Stat label="Available spaces" value={stats.rooms} note="Ready when you are" icon={<Armchair size={18}/>} tone="mint"/>
            <Stat label="Total bookings" value={stats.bookings} note="Across your workspace" icon={<CalendarDays size={18}/>} tone="lavender"/>
            <Stat label="Awaiting approval" value={stats.pending} note="Needs your attention" icon={<Clock3 size={18}/>} tone="peach"/>
            <Stat label="Confirmed" value={stats.confirmed} note="Good to go" icon={<Check size={18}/>} tone="blue"/>
          </section>
          <section className="section-head"><div><div className="eyebrow">A SPACE FOR EVERY IDEA</div><h2>Find your space</h2></div><button className="text-btn" onClick={() => setPage('rooms')}>View all spaces <ArrowUpRight size={16}/></button></section>
          <RoomGrid rooms={rooms.slice(0, 3)} onBook={room => { setSelectedRoom(room._id); setShowModal(true); }}/>
          <section className="section-head upcoming-head"><div><div className="eyebrow">WHAT'S COMING UP</div><h2>Upcoming bookings</h2></div><button className="text-btn" onClick={() => setPage('bookings')}>All bookings <ArrowUpRight size={16}/></button></section>
          <BookingTable bookings={stats.upcoming} onStatus={changeStatus}/>
        </>}
        {page === 'rooms' && <><section className="page-title"><div><div className="eyebrow">THE RIGHT SPACE IS WAITING</div><h1>Explore spaces<span className="title-period">.</span></h1><p className="subheading">Thoughtfully equipped rooms for focused work and big ideas.</p></div><button className="primary-btn" onClick={() => setShowModal(true)}><Plus size={18}/> New booking</button></section><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search spaces, amenities..."/></div><span className="result-count">{filteredRooms.length} spaces available</span></div><RoomGrid rooms={filteredRooms} onBook={room => { setSelectedRoom(room._id); setShowModal(true); }}/></>}
        {page === 'bookings' && <><section className="page-title"><div><div className="eyebrow">YOUR TIME, WELL PLANNED</div><h1>Bookings<span className="title-period">.</span></h1><p className="subheading">Review reservations and keep your workspace running smoothly.</p></div><button className="primary-btn" onClick={() => setShowModal(true)}><Plus size={18}/> New booking</button></section><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search people or meetings..."/></div><div className="filter-wrap"><Settings2 size={16}/><select value={status} onChange={e => setStatus(e.target.value)}><option>All</option><option>Pending</option><option>Confirmed</option><option>Cancelled</option></select></div></div><BookingTable bookings={filteredBookings} onStatus={changeStatus}/></>}
        {loading && <div className="loading">Preparing your workspace...</div>}
        <footer>Made for better workdays <span>·</span> Roomly Workspace <span className="footer-right">MERN stack demo</span></footer>
      </div>
    </main>
    {showModal && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowModal(false)}><form className="booking-modal" onSubmit={submitBooking}><div className="modal-head"><div><div className="eyebrow">LET'S MAKE IT HAPPEN</div><h2>Book a space</h2></div><button type="button" className="icon-btn" onClick={() => setShowModal(false)}><X size={20}/></button></div><label>Choose a room<select value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)} required>{rooms.map(room => <option key={room._id} value={room._id}>{room.name} · up to {room.capacity} people</option>)}</select></label><div className="form-grid"><label>Your name<input name="bookedBy" placeholder="e.g. Alex Morgan" required maxLength="80"/></label><label>Email address<input name="email" type="email" placeholder="alex@company.com" required/></label></div><label>Meeting purpose<input name="purpose" placeholder="What are you meeting about?" required maxLength="160"/></label><div className="form-grid"><label>Starts at<input name="startAt" type="datetime-local" min={new Date(Date.now() + 60000).toISOString().slice(0,16)} required/></label><label>Ends at<input name="endAt" type="datetime-local" required/></label></div><label>Number of attendees<input name="attendees" type="number" min="1" max="100" defaultValue="2" required/></label><div className="modal-note"><Zap size={16}/> Reservations are checked for time conflicts before they're saved.</div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowModal(false)}>Cancel</button><button className="primary-btn" type="submit">Request booking <ArrowUpRight size={16}/></button></div></form></div>}
  </div>;
}

function Stat({ label, value, note, icon, tone }) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-value">{value}</div><div className="stat-label">{label}</div><div className="stat-note">{note}</div></div>; }
function RoomGrid({ rooms, onBook }) { if (!rooms.length) return <div className="empty-state">No spaces match your search. Try another keyword.</div>; return <div className="room-grid">{rooms.map((room, i) => <article className="room-card" key={room._id}><div className={`room-visual visual-${room.image || ['focus','studio','boardroom','creative'][i % 4]}`}><div className="visual-label">{room.capacity <= 4 ? 'FOCUS SPACE' : room.capacity <= 8 ? 'TEAM SPACE' : 'MEETING SPACE'}</div><div className="room-art"><Armchair size={58} strokeWidth={1}/></div><div className="capacity-pill"><Users size={14}/> Up to {room.capacity}</div></div><div className="room-info"><div className="room-name-row"><h3>{room.name}</h3><span className="rate">{money(room.hourlyRate)}<small>/hr</small></span></div><div className="room-location"><MapPin size={14}/>{room.location}</div><div className="amenities">{room.amenities.slice(0,3).map(a => <span key={a}>{a}</span>)}</div><button className="room-book" onClick={() => onBook(room)}>Book this space <ArrowUpRight size={16}/></button></div></article>)}</div>; }
function BookingTable({ bookings, onStatus }) { if (!bookings.length) return <div className="empty-state">No bookings to show yet. Create a reservation to get started.</div>; return <div className="table-wrap"><table><thead><tr><th>MEETING</th><th>SPACE</th><th>DATE & TIME</th><th>PEOPLE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{bookings.map(b => <tr key={b._id}><td><div className="meeting-cell"><div className="meeting-avatar">{b.bookedBy?.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</div><div><strong>{b.purpose}</strong><small>{b.bookedBy}</small></div></div></td><td>{b.room?.name || 'Room unavailable'}</td><td><div className="date-cell">{dateLabel(b.startAt)}<small>until {new Date(b.endAt).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}</small></div></td><td>{b.attendees} people</td><td><span className={`status status-${b.status.toLowerCase()}`}><i/>{b.status}</span></td><td>{b.status === 'Pending' ? <button className="table-action" onClick={() => onStatus(b._id,'Confirmed')}>Approve</button> : b.status === 'Confirmed' ? <button className="table-action muted-action" onClick={() => onStatus(b._id,'Cancelled')}>Cancel</button> : <span className="dash">—</span>}</td></tr>)}</tbody></table></div>; }

export default App;
