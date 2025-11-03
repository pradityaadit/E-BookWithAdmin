'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { storage, User } from '@/lib/storage';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Trash2, Mail, Calendar } from 'lucide-react';

export default function AdminUsersPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) {
      router.push('/admin/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    if (typeof window !== 'undefined') {
      const allUsers = storage.getUsers().filter((u) => u.role === 'user');
      setUsers(allUsers.reverse());
    }
  };

  const handleDelete = (userId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus user ini? Semua data sewa user juga akan terhapus.')) {
      storage.deleteUser(userId);

      const rentals = storage.getRentals().filter((r) => r.userId !== userId);
      storage.saveRentals(rentals);

      loadUsers();
    }
  };

  if (isLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Kelola User</h1>
            <p className="text-gray-600">Daftar user yang terdaftar di sistem</p>
          </div>

          {users.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <p className="text-gray-500 text-lg">Belum ada user yang terdaftar</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {users.map((userData, index) => (
                <motion.div
                  key={userData.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="w-16 h-16 border-2 border-blue-600">
                          <AvatarImage src={userData.profilePhoto} />
                          <AvatarFallback className="bg-blue-600 text-white text-xl">
                            {userData.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 space-y-2">
                          <div>
                            <h3 className="text-xl font-bold">{userData.name}</h3>
                            <div className="flex items-center gap-2 text-gray-600 text-sm">
                              <Mail className="w-4 h-4" />
                              {userData.email}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-gray-500 text-sm">
                            <Calendar className="w-4 h-4" />
                            <span>
                              Bergabung: {format(new Date(userData.createdAt), 'dd MMM yyyy')}
                            </span>
                          </div>

                          <div className="pt-2">
                            <Button
                              onClick={() => handleDelete(userData.id)}
                              variant="destructive"
                              size="sm"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Hapus User
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
