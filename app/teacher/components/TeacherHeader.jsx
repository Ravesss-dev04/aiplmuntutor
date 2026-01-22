import { SidebarTrigger } from '@/components/ui/sidebar'
import { UserButton, useUser } from '@clerk/nextjs'
import React, { useEffect, useRef, useState } from 'react'
import { IoNotifications } from 'react-icons/io5'
import { Bell, CheckCircle, AlertCircle } from 'lucide-react'

function TeacherHeader () {
    const { user } = useUser();
    const [showNotif, setShowNotif] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const notifRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if(notifRef.current && !notifRef.current.contains(event.target)){
                setShowNotif(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside )
        }
    }, [])

    useEffect(() => {
        if (user) {
            fetchNotifications();
            // Poll for new notifications every 60s
            const interval = setInterval(fetchNotifications, 60000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/notifications');
            if (response.ok) {
                const data = await response.json();
                setNotifications(data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        } finally {
            setLoading(false);
        }
    };

    const unreadCount = notifications.filter(n => n.status === 'unread').length;

    return (
        <div className='p-4 flex justify-between items-center shadow-sm bg-[#0D1117] border-b border-[#30363d]'>
            <SidebarTrigger className='text-green-400'/> <span className='md:hidden visible text-white text-1xl ml-2'><span className='text-green-500'>PLMun</span> <span className='text-gray-300'> AI - Tutor</span> </span>
            <div className='relative flex items-center gap-3 ml-auto' ref={notifRef}>

            <div 
                className="relative cursor-pointer transition-transform hover:scale-105"
                onClick={() => setShowNotif(!showNotif)}
            >
                <IoNotifications className='text-gray-400 hover:text-green-500 w-6 h-6 transition-colors' />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </div>
            
            {showNotif && (
                <div className='absolute right-0 top-12 text-white bg-[#161B22] rounded-xl shadow-2xl w-80 z-50 border border-[#30363d] overflow-hidden animate-in fade-in zoom-in-95 duration-200'>
                    <div className="p-3 border-b border-[#30363d] flex justify-between items-center bg-[#0d1117]">
                        <p className='font-semibold text-sm text-green-400 flex items-center gap-2'>
                           <Bell size={14} /> Notification
                        </p>
                        <span className="text-xs text-gray-500">{notifications.length} total</span>
                    </div>
                    
                    <ul className='max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700'>
                        {loading && notifications.length === 0 ? (
                            <li className="p-4 text-center text-gray-500 text-sm">Loading...</li>
                        ) : notifications.length > 0 ? (
                            notifications.map((notif, index) => (
                                <li key={index} className='p-3 border-b border-[#30363d] hover:bg-[#21262d] transition cursor-default relative group'>
                                    <div className="flex gap-3">
                                        <div className="mt-1">
                                            {notif.type === 'submission' ? (
                                                 <CheckCircle size={16} className="text-green-500" />
                                            ) : (
                                                 <AlertCircle size={16} className="text-blue-500" />
                                            )}
                                        </div>
                                        <div>
                                            <p className='text-sm text-gray-200 leading-snug'>{notif.message}</p>
                                            <p className='text-xs text-gray-500 mt-1'>
                                                {new Date(notif.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    {notif.status === 'unread' && (
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-2 bg-green-500 rounded-full"></div>
                                    )}
                                </li>
                            ))
                        ) : (
                            <li className="p-6 text-center text-gray-500 text-sm italic">
                                No notifications yet
                            </li>
                        )}
                    </ul>
                </div>
            )}
            <UserButton  />
            </div>
        </div>
    )   
}

export default TeacherHeader