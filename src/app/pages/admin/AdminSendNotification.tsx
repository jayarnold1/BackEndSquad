import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { toast } from 'sonner';

export default function AdminSendNotification() {
  const { user } = useAuth();
  const { sendAdminNotification } = useNotifications();
  const [targetUserId, setTargetUserId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');

  const handleSend = () => {
    if (!targetUserId || !title || !message) {
      toast.error('Please fill user ID, title, and message');
      return;
    }
    sendAdminNotification(targetUserId, title, message, link || undefined);
    toast.success('Notification sent!');
    setTitle('');
    setMessage('');
    setLink('');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Send Notification to User</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>User ID or Email</Label>
            <Input placeholder="e.g., user123 or john@example.com" value={targetUserId} onChange={e => setTargetUserId(e.target.value)} />
          </div>
          <div>
            <Label>Title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div>
            <Label>Message</Label>
            <Textarea rows={3} value={message} onChange={e => setMessage(e.target.value)} />
          </div>
          <div>
            <Label>Link (optional)</Label>
            <Input placeholder="/dashboard or /appointments" value={link} onChange={e => setLink(e.target.value)} />
          </div>
          <Button onClick={handleSend}>Send Notification</Button>
        </CardContent>
      </Card>
    </div>
  );
}