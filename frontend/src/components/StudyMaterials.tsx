import { ArrowLeft, FileText, Download, Search, Filter } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

import { dataManager } from '../lib/dataManager';
import { useEffect, useState } from 'react';

interface StudyMaterialsProps {
  onBack: () => void;
}

export function StudyMaterials({ onBack }: StudyMaterialsProps) {
  const [materials, setMaterials] = useState<any[]>([]);

  useEffect(() => {
    loadMaterials();
    window.addEventListener('dataUpdate', loadMaterials);
    return () => window.removeEventListener('dataUpdate', loadMaterials);
  }, []);

  const loadMaterials = async () => {
    const data = await dataManager.getStudyMaterials();
    setMaterials(data);
  };
  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-gray-300 hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <FileText className="size-6 text-[#2EC866]" />
              <h1 className="text-white">Study Materials</h1>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
              <Input
                placeholder="Search materials..."
                className="pl-10 bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
              />
            </div>
            <Select>
              <SelectTrigger className="w-full md:w-40 bg-[#0d1117] border-[#30363d] text-white">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent className="bg-[#161b22] border-[#30363d]">
                <SelectItem value="all">All Subjects</SelectItem>
                <SelectItem value="dsa">DSA</SelectItem>
                <SelectItem value="dbms">DBMS</SelectItem>
                <SelectItem value="oop">OOP</SelectItem>
                <SelectItem value="os">OS</SelectItem>
                <SelectItem value="aptitude">Aptitude</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {materials.map((material) => (
            <Card key={material.id} className="bg-[#161b22] border-[#30363d] p-6 hover:border-[#2EC866] transition-colors">
              <div className="flex items-start gap-4">
                <div className="size-12 rounded bg-[#2EC866]/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="size-6 text-[#2EC866]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white mb-2 line-clamp-2">{material.title}</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline" className="border-[#30363d] text-gray-400 text-xs">
                      {material.subject}
                    </Badge>
                    <span className="text-gray-500 text-xs">{material.size}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-xs">{material.downloads} downloads</span>
                    <Button size="sm" className="bg-[#2EC866] hover:bg-[#26a356] text-black">
                      <Download className="size-3 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="bg-[#161b22] border-[#30363d] p-6 mt-6">
          <h2 className="text-white mb-4">Popular Materials</h2>
          <div className="space-y-3">
            {materials.slice(0, 3).map((material) => (
              <div key={material.id} className="flex items-center justify-between bg-[#0d1117] border border-[#30363d] rounded p-3">
                <div className="flex items-center gap-3">
                  <FileText className="size-5 text-[#2EC866]" />
                  <div>
                    <p className="text-white">{material.title}</p>
                    <p className="text-gray-400 text-sm">{material.downloads} downloads</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="text-gray-300 hover:text-white">
                  <Download className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
