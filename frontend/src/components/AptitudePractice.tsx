import { ArrowLeft, BookOpen, Brain, MessageSquare, PieChart } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { dataManager } from '../lib/dataManager';

interface AptitudePracticeProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

const iconMap: any = {
  PieChart: PieChart,
  Brain: Brain,
  MessageSquare: MessageSquare,
};

export function AptitudePractice({ onNavigate, onBack }: AptitudePracticeProps) {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    loadCategories();
    window.addEventListener('dataUpdate', loadCategories);
    return () => window.removeEventListener('dataUpdate', loadCategories);
  }, []);

  const loadCategories = async () => {
    const data = await dataManager.getAptitudeCategories();
    setCategories(data);
  };

  const getIcon = (name: string) => {
    const Icon = iconMap[name] || PieChart;
    return Icon;
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-gray-300 hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <BookOpen className="size-6 text-[#2EC866]" />
              <h1 className="text-white">Aptitude Practice</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <p className="text-gray-300 mb-2">Master all aptitude sections for placement tests</p>
          <div className="flex gap-4">
            <Badge className="bg-[#2EC866] text-black">1,400+ Questions</Badge>
            <Badge variant="outline" className="border-[#30363d] text-gray-300">36 Topics</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((category) => {
            const Icon = getIcon(category.iconName || 'PieChart');
            return (
            <Card
              key={category.id}
              className="bg-[#161b22] border-[#30363d] p-6 hover:border-[#2EC866] transition-colors cursor-pointer"
              onClick={() => onNavigate('topic-wise-practice')}
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${category.bgColor}`}>
                  <Icon className={`size-8 ${category.color}`} />
                </div>
                <div className="flex-1">
                  <h2 className="text-white mb-2">{category.title}</h2>
                  <p className="text-gray-400 text-sm mb-4">{category.description}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-400">{category.topics} Topics</span>
                    <span className="text-gray-600">•</span>
                    <span className="text-[#2EC866]">{category.questions} Questions</span>
                  </div>
                </div>
              </div>
            </Card>
            );
          })}
        </div>

        <Card className="bg-[#161b22] border-[#30363d] p-6 mt-6">
          <h2 className="text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {[
              { topic: 'Time & Work', score: '8/10', time: '2 hours ago' },
              { topic: 'Blood Relations', score: '7/10', time: '1 day ago' },
              { topic: 'Percentages', score: '9/10', time: '2 days ago' },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between bg-[#0d1117] border border-[#30363d] rounded p-3">
                <div>
                  <p className="text-white">{activity.topic}</p>
                  <p className="text-gray-400 text-sm">{activity.time}</p>
                </div>
                <Badge className="bg-[#2EC866] text-black">{activity.score}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
