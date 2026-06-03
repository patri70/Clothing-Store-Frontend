import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ShieldAlert, History, UserX, AlertTriangle, ShieldCheck } from "lucide-react";
import { apiFetch } from "../utils/api";

interface AuditLog {
  id: number;
  username: string;
  role: string;
  action: string;
  method: string;
  url: string;
  timestamp: string;
  details: string;
}

interface SuspiciousUser {
  id: number;
  username: string;
  reason: string;
  actionCount: number;
  detectedAt: string;
}

export default function SecurityDashboard() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [suspicious, setSuspicious] = useState<SuspiciousUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [logsRes, suspRes] = await Promise.all([
          apiFetch(`/api/security/logs`),
          apiFetch(`/api/security/suspicious`)
        ]);
        setLogs(await logsRes.json());
        setSuspicious(await suspRes.json());
      } catch (e) {
        console.error("Security fetch failed", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-black text-white rounded-2xl p-8 flex items-center justify-between border-b-4 border-[#FF0808]">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <ShieldAlert className="w-10 h-10 text-[#FF0808]" />
              Security Dashboard
            </h1>
            <p className="text-gray-400 mt-2 italic">Real-time malicious behavior detection system</p>
          </div>
          <div className="hidden md:flex gap-6 text-center">
            <div>
              <p className="text-3xl font-bold text-[#FF0808]">{suspicious.length}</p>
              <p className="text-xs uppercase text-gray-500">Threats Detected</p>
            </div>
            <div className="w-px h-12 bg-gray-800" />
            <div>
              <p className="text-3xl font-bold">{logs.length}</p>
              <p className="text-xs uppercase text-gray-500">Actions Logged</p>
            </div>
          </div>
        </div>

        {/* Observation List (Suspicious Users) */}
        <Card className="border-2 border-red-100 shadow-xl overflow-hidden">
          <CardHeader className="bg-red-50 border-b border-red-100">
            <CardTitle className="flex items-center gap-2 text-red-700">
              <UserX className="w-5 h-5" />
              Observation List (Suspicious Users)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {suspicious.length === 0 ? (
              <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-2">
                <ShieldCheck className="w-12 h-12 text-green-500" />
                <p>No suspicious activities detected. All users are behaving normally.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Intensity</TableHead>
                    <TableHead>Detected At</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suspicious.map((u) => (
                    <TableRow key={u.id} className="hover:bg-red-50/50">
                      <TableCell className="font-bold">{u.username}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-red-600">
                          <AlertTriangle className="w-4 h-4" />
                          {u.reason}
                        </div>
                      </TableCell>
                      <TableCell>{u.actionCount} actions/min</TableCell>
                      <TableCell>{new Date(u.detectedAt).toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <span className="px-3 py-1 bg-red-600 text-white text-[10px] rounded-full font-bold">OBSERVATION</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Audit Logs */}
        <Card className="shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between border-b">
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-gray-500" />
              Recent System Logs
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[500px] overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-white shadow-sm">
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Method/URL</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.slice().reverse().map((log) => (
                    <TableRow key={log.id} className="hover:bg-gray-50 text-xs">
                      <TableCell className="text-gray-400">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </TableCell>
                      <TableCell className="font-semibold">{log.username}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-0.5 rounded text-[10px] ${
                          log.role === 'ROLE_ADMIN' ? 'bg-black text-white' : 'bg-gray-200 text-gray-700'
                        }`}>
                          {log.role.replace('ROLE_', '')}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-[#FF0808]">{log.action}</TableCell>
                      <TableCell className="text-gray-500 italic">
                        {log.method} {log.url}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
