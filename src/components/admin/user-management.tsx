import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Checkbox } from "../ui/checkbox";
import { Users, Trash2, Search, UserCheck, Calendar, Eye, Edit, Mail, MapPin, Briefcase, BookOpen, Download } from "lucide-react";
import { userManagementService } from "../../utils/supabase/services";

interface User {
  id: string;
  username?: string;
  full_name?: string;
  email?: string;
  age?: number;
  gender?: string;
  occupation?: string;
  hometown?: string;
  location?: string;
  interests?: string[];
  target_score?: number;
  study_goals?: string;
  english_level?: string;
  bio?: string;
  created_at?: string;
  last_sign_in_at?: string;
}

interface UserManagementProps {
  accessToken: string;
}

export function UserManagement({ accessToken }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [showBatchActions, setShowBatchActions] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [accessToken]);

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const usersData = await userManagementService.getAllUsers();
      setUsers(usersData);
      setFilteredUsers(usersData);
    } catch (error) {
      console.error("Load users error:", error);
      setError("Failed to load users: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await userManagementService.deleteUser(userId);
      const updatedUsers = users.filter(user => user.id !== userId);
      setUsers(updatedUsers);
      setFilteredUsers(updatedUsers);
    } catch (error) {
      console.error("Delete user error:", error);
      setError("Failed to delete user: " + (error as Error).message);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const viewUser = (user: User) => {
    setSelectedUser(user);
    setIsViewDialogOpen(true);
  };

  const editUser = (user: User) => {
    setEditingUser({ ...user });
    setIsEditDialogOpen(true);
  };

  const saveUser = async () => {
    if (!editingUser) return;

    try {
      const updatedUser = await userManagementService.updateUser(editingUser.id, {
        full_name: editingUser.full_name,
        username: editingUser.username,
        age: editingUser.age,
        gender: editingUser.gender,
        occupation: editingUser.occupation,
        hometown: editingUser.hometown,
        location: editingUser.location,
        interests: editingUser.interests,
        target_score: editingUser.target_score,
        study_goals: editingUser.study_goals,
        english_level: editingUser.english_level,
        bio: editingUser.bio
      });
      
      const updatedUsers = users.map(user => 
        user.id === editingUser.id ? updatedUser : user
      );
      setUsers(updatedUsers);
      setFilteredUsers(updatedUsers);
      setIsEditDialogOpen(false);
      setEditingUser(null);
    } catch (error) {
      console.error("Update user error:", error);
      setError("Failed to update user: " + (error as Error).message);
    }
  };

  const toggleUserSelection = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
    setShowBatchActions(newSelected.size > 0);
  };

  const selectAllUsers = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set());
      setShowBatchActions(false);
    } else {
      setSelectedUsers(new Set(filteredUsers.map(user => user.id)));
      setShowBatchActions(true);
    }
  };

  const deleteSelectedUsers = async () => {
    if (selectedUsers.size === 0) return;

    try {
      for (const userId of selectedUsers) {
        await userManagementService.deleteUser(userId);
      }

      const updatedUsers = users.filter(user => !selectedUsers.has(user.id));
      setUsers(updatedUsers);
      setFilteredUsers(updatedUsers);
      setSelectedUsers(new Set());
      setShowBatchActions(false);
    } catch (error) {
      console.error("Batch delete error:", error);
      setError("Failed to delete selected users: " + (error as Error).message);
    }
  };

  const exportUsers = () => {
    const usersToExport = selectedUsers.size > 0 
      ? users.filter(user => selectedUsers.has(user.id))
      : users;

    const csv = [
      ['Name', 'Username', 'Email', 'Age', 'Gender', 'Occupation', 'Location', 'Hometown', 'Target Score', 'English Level', 'Created At', 'Last Active'],
      ...usersToExport.map(user => [
        user.full_name || '',
        user.username || '',
        user.email || '',
        user.age?.toString() || '',
        user.gender || '',
        user.occupation || '',
        user.location || '',
        user.hometown || '',
        user.target_score?.toString() || '',
        user.english_level || '',
        formatDate(user.created_at || ''),
        formatDate(user.last_sign_in_at || '')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);

  // Search users when search term changes
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredUsers(users);
    } else {
      const searchUsers = async () => {
        setSearchLoading(true);
        try {
          const searchResults = await userManagementService.searchUsers(searchTerm);
          setFilteredUsers(searchResults);
        } catch (error) {
          console.error('Search error:', error);
          // Fallback to client-side filtering
          const filtered = users.filter(user => {
            if (!user) return false;
            const searchLower = searchTerm.toLowerCase();
            return (user.full_name?.toLowerCase().includes(searchLower)) ||
                   (user.username?.toLowerCase().includes(searchLower)) ||
                   (user.email?.toLowerCase().includes(searchLower)) ||
                   (user.occupation?.toLowerCase().includes(searchLower)) ||
                   (user.location?.toLowerCase().includes(searchLower)) ||
                   (user.hometown?.toLowerCase().includes(searchLower));
          });
          setFilteredUsers(filtered);
        } finally {
          setSearchLoading(false);
        }
      };
      
      searchUsers();
    }
  }, [searchTerm, users]);

  return (
    <>
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                User Management
              </CardTitle>
              <CardDescription>
                Manage student accounts and profiles
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              {users.length} total users
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search and Actions */}
          <div className="flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users by name, email, occupation, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={exportUsers}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>

          {/* Batch Actions */}
          {showBatchActions && (
            <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
              <span className="text-sm font-medium">
                {selectedUsers.size} user{selectedUsers.size !== 1 ? 's' : ''} selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={deleteSelectedUsers}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Selected
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedUsers(new Set());
                    setShowBatchActions(false);
                  }}
                >
                  Clear Selection
                </Button>
              </div>
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Users Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                      onCheckedChange={selectAllUsers}
                    />
                  </TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Target Score</TableHead>
                  <TableHead>Last Active</TableHead>
                  <TableHead className="w-[150px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading || searchLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        {searchLoading ? 'Searching...' : 'Loading users...'}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <UserCheck className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">
                        {searchTerm ? "No users found matching your search" : "No users registered yet"}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedUsers.has(user.id)}
                          onCheckedChange={() => toggleUserSelection(user.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{user.full_name || user.username || "Unnamed User"}</div>
                          <div className="text-sm text-muted-foreground">
                            {user.email || `ID: ${user.id.slice(0, 8)}`}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">
                            <span className="font-medium">{user.age || 'N/A'}</span> • {user.gender || 'Not specified'}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {user.occupation || 'N/A'} • {user.location || user.hometown || 'N/A'}
                          </div>
                          {user.interests && user.interests.length > 0 && (
                            <div className="flex gap-1 flex-wrap mt-1">
                              {user.interests.slice(0, 2).map((interest, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {interest}
                                </Badge>
                              ))}
                              {user.interests.length > 2 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{user.interests.length - 2}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.target_score && user.target_score >= 7 ? "default" : "secondary"}>
                          Band {user.target_score || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {formatDate(user.last_sign_in_at || user.created_at || '')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => viewUser(user)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editUser(user)}
                            className="text-green-600 hover:text-green-700"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete User</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {user.profile.name || "this user"}? 
                                  This action cannot be undone and will remove all their data including 
                                  profile, documents, and chat history.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => deleteUser(user.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete User
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* View User Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              Complete profile information for {selectedUser?.profile.name}
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Personal Information
                  </h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Name:</strong> {selectedUser.full_name || 'Not provided'}</p>
                    <p><strong>Username:</strong> {selectedUser.username || 'Not provided'}</p>
                    <p><strong>Age:</strong> {selectedUser.age || 'Not provided'}</p>
                    <p><strong>Gender:</strong> {selectedUser.gender || 'Not provided'}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Contact
                  </h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Email:</strong> {selectedUser.email || 'Not provided'}</p>
                    <p><strong>User ID:</strong> {selectedUser.id}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Professional
                  </h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Occupation:</strong> {selectedUser.occupation || 'Not provided'}</p>
                    <p><strong>Target Score:</strong> Band {selectedUser.target_score || 'Not set'}</p>
                    <p><strong>English Level:</strong> {selectedUser.english_level || 'Not specified'}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Location
                  </h4>
                  <div className="space-y-1 text-sm">
                    <p><strong>Location:</strong> {selectedUser.location || 'Not provided'}</p>
                    <p><strong>Hometown:</strong> {selectedUser.hometown || 'Not provided'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Interests
                </h4>
                <div className="flex gap-2 flex-wrap">
                  {(selectedUser.interests || []).map((interest, idx) => (
                    <Badge key={idx} variant="secondary">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Activity
                </h4>
                <div className="space-y-1 text-sm">
                  <p><strong>Last Active:</strong> {formatDate(selectedUser.lastActive)}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update profile information for {editingUser?.full_name || editingUser?.username || 'User'}
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <Input
                    value={editingUser.full_name || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      full_name: e.target.value
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Username</label>
                  <Input
                    value={editingUser.username || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      username: e.target.value
                    })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Email (Read-only)</label>
                <Input
                  type="email"
                  value={editingUser.email || ''}
                  disabled
                  className="bg-gray-100"
                />
                <p className="text-xs text-muted-foreground">Email cannot be changed here</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Age</label>
                  <Input
                    type="number"
                    value={editingUser.age || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      age: parseInt(e.target.value) || undefined
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Gender</label>
                  <Input
                    value={editingUser.gender || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      gender: e.target.value
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target Score</label>
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    value={editingUser.target_score || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      target_score: parseFloat(e.target.value) || undefined
                    })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Occupation</label>
                  <Input
                    value={editingUser.occupation || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      occupation: e.target.value
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Location</label>
                  <Input
                    value={editingUser.location || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      location: e.target.value
                    })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hometown</label>
                  <Input
                    value={editingUser.hometown || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      hometown: e.target.value
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">English Level</label>
                  <select
                    value={editingUser.english_level || ''}
                    onChange={(e) => setEditingUser({
                      ...editingUser,
                      english_level: e.target.value
                    })}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="">Select Level</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="native">Native</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Study Goals</label>
                <textarea
                  value={editingUser.study_goals || ''}
                  onChange={(e) => setEditingUser({
                    ...editingUser,
                    study_goals: e.target.value
                  })}
                  className="w-full p-2 border rounded-md"
                  rows={3}
                  placeholder="Enter study goals..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Bio</label>
                <textarea
                  value={editingUser.bio || ''}
                  onChange={(e) => setEditingUser({
                    ...editingUser,
                    bio: e.target.value
                  })}
                  className="w-full p-2 border rounded-md"
                  rows={3}
                  placeholder="Enter bio..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Interests (comma-separated)</label>
                <Input
                  value={(editingUser.interests || []).join(', ')}
                  onChange={(e) => setEditingUser({
                    ...editingUser,
                    interests: e.target.value.split(',').map(i => i.trim()).filter(i => i)
                  })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={saveUser}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}