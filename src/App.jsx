import { useEffect, useMemo, useState } from 'react'
import img1 from './assets/img1.jpg'
import img2 from './assets/img2.jpg'
import img3 from './assets/img3.jpg'
import img4 from './assets/img4.jpg'
import img5 from './assets/img5.jpg'
import img6 from './assets/img6.jpg'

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

const publicNavLinks = ['Home', 'Events', 'Pages', 'Give Online', 'Messages', 'Contact']

const serviceItems = [
  {
    title: 'Weekly Services',
    description: 'Join our regular worship services and moments of prayer every week.',
  },
  {
    title: 'Youth',
    description: 'Helping young people grow in faith, character, and community.',
  },
  {
    title: 'Kids',
    description: 'A warm and joyful space where children learn the Word of God.',
  },
  {
    title: 'Special Events',
    description: 'Stay connected with conferences, celebrations, and outreach activities.',
  },
  {
    title: 'Counseling',
    description: 'Guidance, encouragement, and spiritual support for families and individuals.',
  },
  {
    title: 'Benevolence',
    description: 'Serving the local community through care, support, and compassion.',
  },
]

const messageCards = [
  {
    image: img4,
    title: 'Renewing Your Mind',
    meta: 'Hope for Tomorrow',
  },
  {
    image: img5,
    title: 'Having Faith When Life Is Hard',
    meta: 'Past Messages',
  },
  {
    image: img6,
    title: 'The Hope of His Calling',
    meta: 'Next Message',
  },
]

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
          <p className="mt-2 text-2xl font-bold text-[#071d38]">{members.length}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Total Donations</p>
          <p className="mt-2 text-2xl font-bold text-[#f28c45]">{totalDonations} RWF</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">This Month Donations</p>
          <p className="mt-2 text-2xl font-bold text-[#de7630]">
            {currentMonthDonations} RWF
          </p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Upcoming Events</p>
          <p className="mt-2 text-2xl font-bold text-[#8c4d22]">{events.length}</p>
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
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-[#f28c45]"
              placeholder="Member name"
              value={memberForm.name}
              onChange={(event) =>
                setMemberForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-[#f28c45]"
              placeholder="Phone number"
              value={memberForm.phone}
              onChange={(event) =>
                setMemberForm((prev) => ({ ...prev, phone: event.target.value }))
              }
            />
            <button className="w-full rounded bg-[#f28c45] px-3 py-2 text-white hover:bg-[#de7630]">
              {memberEditId ? 'Update Member' : 'Save Member'}
            </button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-[#f8ede2] text-sm text-slate-600">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Phone</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.member_id} className="border-t border-[#f3e3d3]">
                  <td className="px-3 py-2">{member.member_id}</td>
                  <td className="px-3 py-2">{member.name}</td>
                  <td className="px-3 py-2">{member.phone}</td>
                  <td className="flex gap-2 px-3 py-2">
                    <button
                      className="rounded bg-[#de7630] px-2 py-1 text-xs text-white"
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
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-[#f28c45]"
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
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-[#f28c45]"
              placeholder="Amount"
              type="number"
              value={donationForm.amount}
              onChange={(event) =>
                setDonationForm((prev) => ({ ...prev, amount: event.target.value }))
              }
            />
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-[#f28c45]"
              type="date"
              value={donationForm.date}
              onChange={(event) =>
                setDonationForm((prev) => ({ ...prev, date: event.target.value }))
              }
            />
            <button className="w-full rounded bg-[#f28c45] px-3 py-2 text-white hover:bg-[#de7630]">
              Save Donation
            </button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-[#f8ede2] text-sm text-slate-600">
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
                  <tr key={donation.donation_id} className="border-t border-[#f3e3d3]">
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
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-[#f28c45]"
              placeholder="Event name"
              value={eventForm.name}
              onChange={(event) =>
                setEventForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <input
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-[#f28c45]"
              type="date"
              value={eventForm.date}
              onChange={(event) =>
                setEventForm((prev) => ({ ...prev, date: event.target.value }))
              }
            />
            <button className="w-full rounded bg-[#f28c45] px-3 py-2 text-white hover:bg-[#de7630]">
              {eventEditId ? 'Update Event' : 'Save Event'}
            </button>
          </form>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-[#f8ede2] text-sm text-slate-600">
              <tr>
                <th className="px-3 py-2">Event ID</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((eventItem) => (
                <tr key={eventItem.event_id} className="border-t border-[#f3e3d3]">
                  <td className="px-3 py-2">{eventItem.event_id}</td>
                  <td className="px-3 py-2">{eventItem.name}</td>
                  <td className="px-3 py-2">{eventItem.date}</td>
                  <td className="flex gap-2 px-3 py-2">
                    <button
                      className="rounded bg-[#de7630] px-2 py-1 text-xs text-white"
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
              <thead className="bg-[#f8ede2] text-sm text-slate-600">
                <tr>
                  <th className="px-3 py-2">Member</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Total Donations</th>
                </tr>
              </thead>
              <tbody>
                {memberDonationSummary.map((report) => (
                  <tr key={report.member_id} className="border-t border-[#f3e3d3]">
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
              <thead className="bg-[#f8ede2] text-sm text-slate-600">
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
                    <tr key={eventItem.event_id} className="border-t border-[#f3e3d3]">
                      <td className="px-3 py-2">{eventItem.name}</td>
                      <td className="px-3 py-2">{eventItem.date}</td>
                      <td className="px-3 py-2">
                        <span
                          className={`rounded px-2 py-1 text-xs font-medium ${
                            isPast
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-[#fde6d4] text-[#de7630]'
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
      <div className="min-h-screen bg-[#f7f4ef] text-slate-900">
        <section className="relative overflow-hidden bg-[#071d38]">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{ backgroundImage: `url(${img1})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071d38] via-[#09254b]/90 to-[#071d38]/70" />

          <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f28c45] text-sm font-bold text-[#f28c45]">
                  C
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-white/60">Rubavu</p>
                  <p className="text-lg font-semibold">Church</p>
                </div>
              </div>

              <nav className="hidden gap-6 text-sm text-white/80 lg:flex">
                {publicNavLinks.map((item) => (
                  <a key={item} href="#home" className="transition hover:text-[#f28c45]">
                    {item}
                  </a>
                ))}
              </nav>

              <button className="rounded bg-[#f28c45] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#de7630]">
                Donate
              </button>
            </header>

            <div className="grid gap-10 pt-14 lg:grid-cols-[1.1fr_430px] lg:items-start">
              <div className="max-w-xl text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#f3bb8f]">
                  Church Love, Faith Love
                </p>
                <h1 className="mt-6 text-5xl font-bold leading-tight sm:text-6xl">
                  Welcome To
                  <br />
                  Our Church
                </h1>
                <p className="mt-6 max-w-lg text-base leading-7 text-white/75">
                  A peaceful place to worship, serve, and grow in faith together with the
                  community. Access the church management system by signing in from the form.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <a
                    href="#login"
                    className="rounded bg-[#f28c45] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#de7630]"
                  >
                    It&apos;s New Here
                  </a>
                </div>
              </div>

              <div
                id="login"
                className="rounded-[28px] bg-white/95 p-6 shadow-[0_20px_60px_rgba(3,16,33,0.35)] backdrop-blur"
              >
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#f28c45]">
                  Sign In
                </p>
                <h2 className="mt-3 text-3xl font-bold text-slate-900">
                  Church Management System
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Use your account to access members, donations, events, and reports.
                </p>
                <form onSubmit={handleLogin} className="mt-6 space-y-4">
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#f28c45] focus:bg-white"
                    placeholder="Username"
                    value={loginForm.username}
                    onChange={(event) =>
                      setLoginForm((prev) => ({ ...prev, username: event.target.value }))
                    }
                  />
                  <input
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#f28c45] focus:bg-white"
                    type="password"
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={(event) =>
                      setLoginForm((prev) => ({ ...prev, password: event.target.value }))
                    }
                  />
                  {loginError && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                      {loginError}
                    </p>
                  )}
                  <button className="w-full rounded-xl bg-[#f28c45] px-4 py-3 font-semibold text-white transition hover:bg-[#de7630]">
                    Login
                  </button>
                </form>
                <div className="mt-5 space-y-2 text-xs text-slate-500">
                  <p>
                    Demo login: <span className="font-semibold text-slate-700">admin / admin123</span>
                  </p>
                  <p>
                    Backend URL: <span className="font-medium">{API_BASE_URL}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="relative mx-auto mt-12 max-w-5xl translate-y-16">
              <div className="grid gap-5 rounded-[28px] bg-white p-5 shadow-[0_20px_50px_rgba(15,23,42,0.18)] md:grid-cols-[240px_1fr] md:items-center md:p-7">
                <img
                  src={img1}
                  alt="Worship gathering"
                  className="h-40 w-full rounded-2xl object-cover md:h-full"
                />
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h3 className="text-3xl font-bold text-slate-900">
                      Join the Sunday Live Stream
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      Every Sunday at 9:00 am and 11:00 am
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button className="rounded bg-[#f28c45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#de7630]">
                      Join Now
                    </button>
                    <button className="rounded border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                      Past Messages
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                Our Services
              </p>
              <h2 className="mt-4 text-4xl font-bold leading-tight text-slate-900">
                We Love Serving Our Local Community
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-slate-600">
                Through worship, discipleship, counseling, and outreach, our church exists
                to love God and serve people with compassion.
              </p>
              <button className="mt-8 rounded bg-[#f28c45] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#de7630]">
                Learn More
              </button>

              <div className="mt-10 grid grid-cols-2 gap-4">
                <img
                  src={img2}
                  alt="Church youth fellowship"
                  className="h-40 w-full rounded-2xl object-cover shadow-sm"
                />
                <img
                  src={img3}
                  alt="Church community outdoors"
                  className="h-40 w-full rounded-2xl object-cover shadow-sm"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {serviceItems.map((item) => (
                <div key={item.title} className="rounded-2xl bg-white p-6 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-lg text-slate-700">
                    +
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                Current Series
              </p>
              <h2 className="mt-4 text-4xl font-bold text-slate-900">Hope for Tomorrow</h2>
              <p className="mt-4 text-base leading-7 text-slate-500">
                Get caught up with messages that inspire faith, hope, and daily spiritual
                growth for the whole family.
              </p>
            </div>

            <div className="mt-14 grid gap-8 lg:grid-cols-3">
              {messageCards.map((card) => (
                <article key={card.title} className="group">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-64 w-full rounded-2xl object-cover"
                  />
                  <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
                    {card.meta}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">{card.title}</h3>
                  <a
                    href="#login"
                    className="mt-5 inline-flex text-sm font-semibold uppercase tracking-[0.15em] text-slate-900 transition group-hover:text-[#f28c45]"
                  >
                    Listen To The Message
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <header className="bg-[#071d38] px-4 py-4 text-white">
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
          <div className="mb-4 rounded border border-[#f3d1bb] bg-[#fff3ea] px-3 py-2 text-sm text-[#b85e20]">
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
                  ? 'bg-[#f28c45] text-white'
                  : 'bg-white text-slate-700 hover:bg-[#f8ede2]'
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
