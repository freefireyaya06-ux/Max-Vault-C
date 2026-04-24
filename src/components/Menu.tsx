'use client'

import { useState, useEffect } from 'react'
import { User } from '@/types'
import { supabase } from '@/lib/supabase'

interface MenuProps {
  profile: User
  signOut: () => Promise<void>
}

export default function Menu({ profile, signOut }: MenuProps) {
  const [showMenu, setShowMenu] = useState(false)
  const [showOwnerPrompt, setShowOwnerPrompt] = useState(false)
  const [ownerPassword, setOwnerPassword] = useState('')
  const [ownerKey, setOwnerKey] = useState('')
  const [isOwner, setIsOwner] = useState(profile.role === 'owner')
  const [showAdminPrompt, setShowAdminPrompt] = useState(false)
  const [adminKey, setAdminKey] = useState('')
  const [promoteHandle, setPromoteHandle] = useState('')
  const [showPromote, setShowPromote] = useState(false)
  const [shownAdminPopup, setShownAdminPopup] = useState(false)
  const [showAdminWelcome, setShowAdminWelcome] = useState(false)
  useEffect(() => {
    if (profile.role === 'admin' && !shownAdminPopup) {
      setShowAdminWelcome(true)
      setShownAdminPopup(true)
    }
  }, [profile.role, shownAdminPopup])

  const handleOwnerClick = () => {
    setShowOwnerPrompt(true)
  }

  const verifyOwner = async () => {
    if (ownerPassword === 'SOLO-GOLD_b@R3vM7!xTq5_KING' && ownerKey === 'NOTONLYBUTALSO') {
      await supabase
        .from('users')
        .update({ role: 'owner' })
        .eq('id', profile.id)
      setIsOwner(true)
      setShowOwnerPrompt(false)
      alert('You are now the owner!')
    } else {
      alert('Invalid credentials')
    }
  }

  const handleAdminClick = () => {
    if (profile.role === 'admin') {
      setShowAdminPrompt(true)
    } else {
      alert('You are not an admin')
    }
  }

  const verifyAdmin = () => {
    if (adminKey === profile.admin_key) {
      alert('Admin verified')
      // Perhaps some action
    } else {
      alert('Invalid key')
    }
  }

  const handlePromote = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('handle', promoteHandle)
      .single()

    if (error || !data) {
      alert('User not found')
      return
    }

    const adminKey = Math.random().toString(36).substring(2, 15)
    await supabase
      .from('users')
      .update({ role: 'admin', admin_key: adminKey })
      .eq('id', data.id)

    alert(`User @${promoteHandle} is now an admin. Their key is: ${adminKey}`)
    setShowPromote(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="text-gray-500 hover:text-gray-700"
      >
        ⋮
      </button>
      {showMenu && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
          <div className="py-1">
            <button
              onClick={handleOwnerClick}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
            >
              Owner
            </button>
            <button
              onClick={handleAdminClick}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
            >
              Admin
            </button>
            {isOwner && (
              <button
                onClick={() => setShowPromote(true)}
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
              >
                Promote to Admin
              </button>
            )}
            <button
              onClick={signOut}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
      {showOwnerPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white p-6 rounded">
            <h3 className="text-lg font-bold mb-4">Owner Access</h3>
            <input
              type="password"
              placeholder="Password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              className="w-full p-2 border rounded mb-2"
            />
            <input
              type="text"
              placeholder="Entry Key"
              value={ownerKey}
              onChange={(e) => setOwnerKey(e.target.value)}
              className="w-full p-2 border rounded mb-4"
            />
            <div className="flex space-x-2">
              <button onClick={verifyOwner} className="bg-blue-500 text-white px-4 py-2 rounded">
                Verify
              </button>
              <button onClick={() => setShowOwnerPrompt(false)} className="bg-gray-500 text-white px-4 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {showAdminPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white p-6 rounded">
            <h3 className="text-lg font-bold mb-4">Admin Verification</h3>
            <input
              type="text"
              placeholder="Admin Key"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              className="w-full p-2 border rounded mb-4"
            />
            <div className="flex space-x-2">
              <button onClick={verifyAdmin} className="bg-blue-500 text-white px-4 py-2 rounded">
                Verify
              </button>
              <button onClick={() => setShowAdminPrompt(false)} className="bg-gray-500 text-white px-4 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {showAdminWelcome && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white p-6 rounded">
            <h3 className="text-lg font-bold mb-4">Congratulations!</h3>
            <p className="mb-4">You have been promoted to Admin!</p>
            <p className="mb-4">Your admin key is: <span className="font-mono bg-gray-100 p-1 rounded">{profile.admin_key}</span></p>
            <button onClick={() => setShowAdminWelcome(false)} className="bg-blue-500 text-white px-4 py-2 rounded">
              OK
            </button>
          </div>
        </div>
      )}
      {showPromote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
          <div className="bg-white p-6 rounded">
            <h3 className="text-lg font-bold mb-4">Promote to Admin</h3>
            <input
              type="text"
              placeholder="User Handle (without @)"
              value={promoteHandle}
              onChange={(e) => setPromoteHandle(e.target.value)}
              className="w-full p-2 border rounded mb-4"
            />
            <div className="flex space-x-2">
              <button onClick={handlePromote} className="bg-blue-500 text-white px-4 py-2 rounded">
                Promote
              </button>
              <button onClick={() => setShowPromote(false)} className="bg-gray-500 text-white px-4 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}