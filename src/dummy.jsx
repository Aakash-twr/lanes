import React, { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import TaskChart from '@/components/TaskChart';
import TaskDistribution from '@/components/TaskDistribution';
import SuccessRateCard from '@/components/SuccessRateCard';
import SpeedChart from '@/components/SpeedChart';
import CompletionChart from '@/components/CompletionChart';
import BatteryChart from '@/components/BatteryChart';
import TimeChart from '@/components/TimeChart';
import { Download, Info, TrendingUp, Activity, Users, Target, Zap, Clock, Battery, BarChart3 } from 'lucide-react';

const Index = () => {
  const [activeTab, setActiveTab] = useState('overall');
  const [activeSidebarItem, setActiveSidebarItem] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex">
      <Sidebar 
        activeItem={activeSidebarItem}
        onItemClick={setActiveSidebarItem}
      />
      
      <div className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Analytics Dashboard</h1>
              <p className="text-slate-400 text-lg">Monitor and analyze your robot performance metrics in real-time</p>
            </div>
            
            <button className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl">
              <Download size={18} />
              <span className="font-medium">Export Data</span>
            </button>
          </div>

          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Tasks Today"
              value="1,240"
              subtitle="↑ 12% from yesterday"
              icon={<Activity size={20} className="text-blue-400" />}
            />
            <StatsCard
              title="Average Speed"
              value="240m/s"
              subtitle="↑ 8% improvement"
              icon={<Zap size={20} className="text-green-400" />}
            />
            <StatsCard
              title="Completion Rate"
              value="98.5%"
              subtitle="↑ 2.1% this week"
              icon={<Target size={20} className="text-purple-400" />}
            />
            <StatsCard
              title="Battery Efficiency"
              value="94.2%"
              subtitle="Optimal performance"
              icon={<Battery size={20} className="text-orange-400" />}
            />
          </div>

          {/* Performance Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <SpeedChart />
            <CompletionChart />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <BatteryChart />
            <TimeChart />
          </div>

          {/* Main Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Task Distribution */}
            <div className="lg:col-span-1">
              <TaskDistribution />
            </div>
            
            {/* Success and Failure Rate Cards */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <SuccessRateCard
                title="Task Success Rate (%)"
                percentage={95}
                taskCount={1178}
                total={1240}
                type="success"
              />
              <SuccessRateCard
                title="Task Failure Rate (%)"
                percentage={5}
                taskCount={62}
                total={1240}
                type="failure"
              />
            </div>
          </div>

          {/* Task Scheduling Chart */}
          <div className="mb-8">
            <TaskChart />
          </div>

          {/* Summary Stats */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-8 shadow-lg">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
                <BarChart3 size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Performance Summary</h3>
                <p className="text-slate-400">Key insights from today's operations</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-slate-700/30 rounded-xl border border-slate-600/30">
                <div className="text-3xl font-bold text-green-400 mb-2">1,240</div>
                <div className="text-sm text-slate-400">Total Tasks Completed</div>
              </div>
              <div className="text-center p-4 bg-slate-700/30 rounded-xl border border-slate-600/30">
                <div className="text-3xl font-bold text-blue-400 mb-2">4.2min</div>
                <div className="text-sm text-slate-400">Average Task Duration</div>
              </div>
              <div className="text-center p-4 bg-slate-700/30 rounded-xl border border-slate-600/30">
                <div className="text-3xl font-bold text-purple-400 mb-2">24/7</div>
                <div className="text-sm text-slate-400">System Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
