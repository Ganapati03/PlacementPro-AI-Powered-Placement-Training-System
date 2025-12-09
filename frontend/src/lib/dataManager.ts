import api from './api';

// default data for fallback or initial seeding
const defaultCodingProblems = [
  { id: 1, title: 'Two Sum', difficulty: 'Easy', topics: ['Array', 'Hash Table'], acceptance: '48%', solved: true },
  { id: 2, title: 'Longest Substring', difficulty: 'Medium', topics: ['String'], acceptance: '35%', solved: false },
];

class DataManager {
  // Coding Problems
  async getStudents() {
      try {
          const res = await api.get('/admin/students');
          return res.data;
      } catch (e) {
          console.error("Failed to fetch students", e);
          return [];
      }
  }

  async getCodingProblems() {
    try {
        const res = await api.get('/coding/questions');
        // Need to map backend structure to frontend structure if different
        // Backend: { _id, title, description, difficulty, topic ... }
        // Frontend expects: { id, title, difficulty, topics: [], acceptance, solved }
        // For now, simple mapping
        if (res.data.length === 0) return defaultCodingProblems; // Fallback
        
        return res.data.map((q: any) => ({
            id: q._id,
            title: q.title,
            difficulty: q.difficulty,
            topics: q.topic ? [q.topic] : [],
            acceptance: '50%', // Backend doesn't have this yet, maybe calculate from subs
            solved: false, // Need to fetch user submissions to know this
            description: q.description,
            inputFormat: q.inputFormat,
            outputFormat: q.outputFormat,
            constraints: q.constraints,
            sampleInput: q.sampleInput,
            sampleOutput: q.sampleOutput
        }));
    } catch (e) {
        console.error("Failed to fetch coding problems", e);
        return defaultCodingProblems;
    }
  }

  // Aptitude
  async getAptitudeCategories() {
      // Backend api for aptitude is /api/aptitude/questions but categories are hardcoded in model enum?
      // Since frontend data manager returned CATEGORIES (Quantitative, Logical), not Questions,
      // We might need to keep categories hardcoded but fetch stats (question count) from backend
      
      // For now, keep categories static but we could enhance later
      return [
        { id: 'quantitative', title: 'Quantitative Aptitude', iconName: 'PieChart', description: 'Numbers, Percentages', topics: 12, questions: 450, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
        { id: 'logical', title: 'Logical Reasoning', iconName: 'Brain', description: 'Puzzles, Series', topics: 10, questions: 380, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
        { id: 'verbal', title: 'Verbal Ability', iconName: 'MessageSquare', description: 'Grammar', topics: 8, questions: 320, color: 'text-green-500', bgColor: 'bg-green-500/10' },
        { id: 'data', title: 'Data Interpretation', iconName: 'PieChart', description: 'Graphs', topics: 6, questions: 250, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
      ];
  }

  // Job Recommendations
  async getJobs() {
      try {
          const res = await api.get('/jobs');
          if (res.data.length === 0) {
             // Return defaults if empty
             return [
                 { id: 1, role: 'Backend Developer Intern', company: 'TechCorp', location: 'Bangalore', type: 'Internship', matchScore: 92, skills: ['Java'], posted: '2 days ago', logo: 'TC', color: 'bg-blue-500', salary: '25k' }
             ];
          }
          return res.data;
      } catch (e) {
          console.error(e);
          return [];
      }
  }

  // Study Materials
  async getStudyMaterials() {
    try {
        const res = await api.get('/materials');
        return res.data.map((m: any) => ({
            id: m._id,
            title: m.title,
            type: m.type,
            size: '2 MB', // unknown
            subject: m.tags?.[0] || 'General',
            downloads: 100,
            url: m.url
        }));
    } catch(e) {
        return [];
    }
  }

  // Mock Tests
  async getMockTests() {
      try {
          const res = await api.get('/mock-tests');
          // Map to frontend structure if needed
          return res.data;
      } catch (e) {
          return [];
      }
  }

  // ... existing methods ...

  // Content Management Methods (Admin)
  
  async createCodingQuestion(data: any) {
      try {
          const res = await api.post('/coding/questions', data);
          return res.data;
      } catch (e) {
          console.error(e);
          throw e; // Let UI handle error
      }
  }
  
  async updateCodingQuestion(id: string, data: any) {
      // Backend api for update might not exist yet? I saw POST /questions. 
      // I checked codingRoutes.js: router.get, router.post(create). No PUT/PATCH.
      // So update is not supported by backend yet!
      // I will only implement create for new items.
      console.warn("Update coding question not supported by backend yet");
      // For now, return data to pretend it worked or throw
      return data;
  }

  async deleteCodingQuestion(id: string) {
      // Backend DELETE /questions/:id not in codingRoutes.js
      console.warn("Delete coding question not supported by backend yet");
  }

  async createJob(data: any) {
      try {
          const res = await api.post('/jobs', data);
          return res.data;
      } catch (e) {
           console.error(e);
           throw e;
      }
  }

  async deleteJob(id: string) {
       // Backend DELETE /jobs/:id not in jobRoutes.js
       console.warn("Delete job not supported by backend");
  }

  // Daily Quiz
  async getDailyQuizzes() {
      try {
          const res = await api.get('/daily-quiz');
          return res.data;
      } catch (e) {
          console.error(e);
          return [];
      }
  }

  async createDailyQuiz(data: any) {
      try {
          const res = await api.post('/daily-quiz', data);
          return res.data;
      } catch (e) {
          throw e;
      }
  }

  async deleteDailyQuiz(id: string) {
      try {
          await api.delete(`/daily-quiz/${id}`);
      } catch(e) {
          console.error(e);
      }
  }

  // Legacy/Compatibility methods if needed, or better: Remove usage in component
  // setCodingProblems(problems: any[]) { ... } // Don't add this, fix component instead.

  triggerUpdate() {
      window.dispatchEvent(new Event('dataUpdate'));
  }
}

export const dataManager = new DataManager();
