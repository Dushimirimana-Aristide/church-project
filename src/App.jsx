import { useEffect, useMemo, useState } from 'react'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const message = data?.message || 'Request failed.'
    throw new Error(message)
  }

  return data
}

function cardTitle(title) {
  return <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [loadingData, setLoadingData] = useState(false)

  const [members, setMembers] = useState([])
  const [donations, setDonations] = useState([])
  const [events, setEvents] = useState([])

  const [memberForm, setMemberForm] = useState({ name: '', phone: '' })
  const [memberEditId, setMemberEditId] = useState(null)
  const [donationForm, setDonationForm] = useState({
    member_id: '',
    amount: '',
    date: '',
  })
  const [eventForm, setEventForm] = useState({ name: '', date: '' })
  const [eventEditId, setEventEditId] = useState(null)

  const memberDonationSummary = useMemo(() => {
    return members.map((member) => {
      const total = donations
        .filter((donation) => donation.member_id === member.member_id)
        .reduce((sum, donation) => sum + Number(donation.amount), 0)

      return {
        member_id: member.member_id,
        name: member.name,
        phone: member.phone,
        total,
      }
    })
  }, [donations, members])

  const totalDonations = useMemo(
    () => donations.reduce((sum, donation) => sum + Number(donation.amount), 0),
    [donations],
  )

  const currentMonthDonations = useMemo(() => {
    const now = new Date()
    return donations
      .filter((donation) => {
        const donationDate = new Date(donation.date)
        return (
          donationDate.getMonth() === now.getMonth() &&
          donationDate.getFullYear() === now.getFullYear()
        )
      })
      .reduce((sum, donation) => sum + Number(donation.amount), 0)
  }, [donations])

  async function refreshAllData() {
    setLoadingData(true)
    try {
      const [membersData, donationsData, eventsData] = await Promise.all([
        apiRequest('/members'),
        apiRequest('/donations'),
        apiRequest('/events'),
      ])
      setMembers(membersData)
      setDonations(donationsData)
      setEvents(eventsData)
    } catch (error) {
      setStatusMessage(error.message)
    } finally {
      setLoadingData(false)
    }
  }

  async function handleLogin(event) {
    event.preventDefault()
    try {
      await apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify(loginForm),
      })
      setLoginError('')
      setIsAuthenticated(true)
      await refreshAllData()
    } catch (error) {
      setLoginError(error.message)
    }
  }

  async function handleSaveMember(event) {
    event.preventDefault()
    if (!memberForm.name.trim() || !memberForm.phone.trim()) return

    try {
      if (memberEditId) {
        await apiRequest(`/members/${memberEditId}`, {
          method: 'PUT',
          body: JSON.stringify(memberForm),
        })
        setMemberEditId(null)
      } else {
        await apiRequest('/members', {
          method: 'POST',
          body: JSON.stringify(memberForm),
        })
      }
      setMemberForm({ name: '', phone: '' })
      await refreshAllData()
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  async function handleDeleteMember(memberId) {
    try {
      await apiRequest(`/members/${memberId}`, { method: 'DELETE' })
      await refreshAllData()
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  async function handleSaveDonation(event) {
    event.preventDefault()
    if (!donationForm.member_id || !donationForm.amount || !donationForm.date) return

    try {
      await apiRequest('/donations', {
        method: 'POST',
        body: JSON.stringify({
          member_id: Number(donationForm.member_id),
          amount: Number(donationForm.amount),
          date: donationForm.date,
        }),
      })
      setDonationForm({ member_id: '', amount: '', date: '' })
      await refreshAllData()
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  async function handleDeleteDonation(donationId) {
    try {
      await apiRequest(`/donations/${donationId}`, { method: 'DELETE' })
      await refreshAllData()
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  async function handleSaveEvent(event) {
    event.preventDefault()
    if (!eventForm.name.trim() || !eventForm.date) return

    try {
      if (eventEditId) {
        await apiRequest(`/events/${eventEditId}`, {
          method: 'PUT',
          body: JSON.stringify(eventForm),
        })
        setEventEditId(null)
      } else {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify(eventForm),
        })
      }
      setEventForm({ name: '', date: '' })
      await refreshAllData()
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  async function handleDeleteEvent(eventId) {
    try {
      await apiRequest(`/events/${eventId}`, { method: 'DELETE' })
      await refreshAllData()
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      refreshAllData()
    }
  }, [isAuthenticated])

  function renderDashboard() {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Total Members</p>
          <p className="mt-2 text-2xl font-bold text-indigo-700">{members.length}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Total Donations</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{totalDonations} RWF</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">This Month Donations</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {currentMonthDonations} RWF
          </p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Upcoming Events</p>
          <p className="mt-2 text-2xl font-bold text-amber-700">{events.length}</p>
        </div>
      </div>
    )
  }

  function renderMembers() {
    return (
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="rounded-xl bg-white p-5 shadow">
          {cardTitle(memberEditId ? 'Update Member' : 'New Member')}
          <form onSubmit={handleSaveMember} className="mt-4 space-y-3">
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Member name"
              value={memberForm.name}
              onChange={(event) =>
                setMemberForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Phone number"
              value={memberForm.phone}
              onChange={(event) =>
                setMemberForm((prev) => ({ ...prev, phone: event.target.value }))
              }
            />
            <button className="w-full rounded bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700">
              {memberEditId ? 'Update Member' : 'Save Member'}
            </button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-sm text-slate-600">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Phone</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.member_id} className="border-t border-slate-100">
                  <td className="px-3 py-2">{member.member_id}</td>
                  <td className="px-3 py-2">{member.name}</td>
                  <td className="px-3 py-2">{member.phone}</td>
                  <td className="flex gap-2 px-3 py-2">
                    <button
                      className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
                      onClick={() => {
                        setMemberForm({ name: member.name, phone: member.phone })
                        setMemberEditId(member.member_id)
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="rounded bg-red-600 px-2 py-1 text-xs text-white"
                      onClick={() => handleDeleteMember(member.member_id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  function renderDonations() {
    return (
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="rounded-xl bg-white p-5 shadow">
          {cardTitle('Record Donation')}
          <form onSubmit={handleSaveDonation} className="mt-4 space-y-3">
            <select
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              value={donationForm.member_id}
              onChange={(event) =>
                setDonationForm((prev) => ({ ...prev, member_id: event.target.value }))
              }
            >
              <option value="">Select Member</option>
              {members.map((member) => (
                <option key={member.member_id} value={member.member_id}>
                  {member.name}
                </option>
              ))}
            </select>
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Amount"
              type="number"
              value={donationForm.amount}
              onChange={(event) =>
                setDonationForm((prev) => ({ ...prev, amount: event.target.value }))
              }
            />
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              type="date"
              value={donationForm.date}
              onChange={(event) =>
                setDonationForm((prev) => ({ ...prev, date: event.target.value }))
              }
            />
            <button className="w-full rounded bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700">
              Save Donation
            </button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-sm text-slate-600">
              <tr>
                <th className="px-3 py-2">Donation ID</th>
                <th className="px-3 py-2">Member</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => {
                const donor = members.find(
                  (member) => member.member_id === donation.member_id,
                )
                return (
                  <tr key={donation.donation_id} className="border-t border-slate-100">
                    <td className="px-3 py-2">{donation.donation_id}</td>
                    <td className="px-3 py-2">{donor ? donor.name : 'Unknown Member'}</td>
                    <td className="px-3 py-2">{donation.amount} RWF</td>
                    <td className="px-3 py-2">{donation.date}</td>
                    <td className="px-3 py-2">
                      <button
                        className="rounded bg-red-600 px-2 py-1 text-xs text-white"
                        onClick={() => handleDeleteDonation(donation.donation_id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  function renderEvents() {
    return (
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="rounded-xl bg-white p-5 shadow">
          {cardTitle(eventEditId ? 'Update Event' : 'New Event')}
          <form onSubmit={handleSaveEvent} className="mt-4 space-y-3">
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Event name"
              value={eventForm.name}
              onChange={(event) =>
                setEventForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              type="date"
              value={eventForm.date}
              onChange={(event) =>
                setEventForm((prev) => ({ ...prev, date: event.target.value }))
              }
            />
            <button className="w-full rounded bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700">
              {eventEditId ? 'Update Event' : 'Save Event'}
            </button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-sm text-slate-600">
              <tr>
                <th className="px-3 py-2">Event ID</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((eventItem) => (
                <tr key={eventItem.event_id} className="border-t border-slate-100">
                  <td className="px-3 py-2">{eventItem.event_id}</td>
                  <td className="px-3 py-2">{eventItem.name}</td>
                  <td className="px-3 py-2">{eventItem.date}</td>
                  <td className="flex gap-2 px-3 py-2">
                    <button
                      className="rounded bg-amber-500 px-2 py-1 text-xs text-white"
                      onClick={() => {
                        setEventForm({ name: eventItem.name, date: eventItem.date })
                        setEventEditId(eventItem.event_id)
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="rounded bg-red-600 px-2 py-1 text-xs text-white"
                      onClick={() => handleDeleteEvent(eventItem.event_id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  function renderReports() {
    return (
      <div className="space-y-6">
        <div className="rounded-xl bg-white p-5 shadow">
          {cardTitle('Member Report')}
          <div className="mt-4 overflow-hidden rounded border border-slate-200">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-sm text-slate-600">
                <tr>
                  <th className="px-3 py-2">Member</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Total Donations</th>
                </tr>
              </thead>
              <tbody>
                {memberDonationSummary.map((report) => (
                  <tr key={report.member_id} className="border-t border-slate-100">
                    <td className="px-3 py-2">{report.name}</td>
                    <td className="px-3 py-2">{report.phone}</td>
                    <td className="px-3 py-2">{report.total} RWF</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          {cardTitle('Event Report')}
          <div className="mt-4 overflow-hidden rounded border border-slate-200">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-sm text-slate-600">
                <tr>
                  <th className="px-3 py-2">Event Name</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map((eventItem) => {
                  const isPast = new Date(eventItem.date) < new Date()
                  return (
                    <tr key={eventItem.event_id} className="border-t border-slate-100">
                      <td className="px-3 py-2">{eventItem.name}</td>
                      <td className="px-3 py-2">{eventItem.date}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`rounded px-2 py-1 text-xs font-medium ${
                            isPast
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {isPast ? 'Completed' : 'Upcoming'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
          <h1 className="text-2xl font-bold text-slate-800">Church Management System</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to continue</p>
          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              placeholder="Username"
              value={loginForm.username}
              onChange={(event) =>
                setLoginForm((prev) => ({ ...prev, username: event.target.value }))
              }
            />
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={(event) =>
                setLoginForm((prev) => ({ ...prev, password: event.target.value }))
              }
            />
            {loginError && <p className="text-sm text-red-600">{loginError}</p>}
            <button className="w-full rounded bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700">
              Login
            </button>
          </form>
          <p className="mt-4 text-xs text-slate-500">Demo login: admin / admin123</p>
          <p className="mt-2 text-xs text-slate-500">
            Backend URL: <span className="font-medium">{API_BASE_URL}</span>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-indigo-700 px-4 py-4 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Rubavu Church Management System</h1>
          <button
            className="rounded bg-white/20 px-3 py-2 text-sm hover:bg-white/30"
            onClick={() => setIsAuthenticated(false)}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 md:p-6">
        {statusMessage && (
          <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {statusMessage}
          </div>
        )}
        {loadingData && (
          <div className="mb-4 rounded border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
            Loading latest data from database...
          </div>
        )}
        <nav className="mb-6 flex flex-wrap gap-2">
          {[
            ['dashboard', 'Dashboard'],
            ['members', 'Members'],
            ['donations', 'Donations'],
            ['events', 'Events'],
            ['reports', 'Reports'],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`rounded px-3 py-2 text-sm font-medium ${
                activeTab === key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-200'
              }`}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </nav>

        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'members' && renderMembers()}
        {activeTab === 'donations' && renderDonations()}
        {activeTab === 'events' && renderEvents()}
        {activeTab === 'reports' && renderReports()}
      </main>
    </div>
  )
}

export default App
