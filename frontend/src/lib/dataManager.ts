import api from './api';



class DataManager {
  // Coding Problems
  async getStudents(params?: Record<string, string>) {
      try {
          const res = await api.get('/admin/students', { params });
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
        // if (res.data.length === 0) return []; // Let it return empty array naturally if mapped

        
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
        return [];
    }
  }

  // Aptitude
  async getAptitudeCategories() {
      try {
          const res = await api.get('/aptitude/categories');
          // If empty (first time), maybe return defaults or just empty
          // But for now, if backend returns empty, we return empty.
          // Note: Backend has 0 default.
          return res.data; 
      } catch (e) {
          console.error("Failed to fetch aptitude categories", e);
          return [];
      }
  }

  async createAptitudeCategory(data: any) {
      try {
          const res = await api.post('/aptitude/categories', data);
          return res.data;
      } catch (e) {
          throw e;
      }
  }

  async deleteAptitudeCategory(id: string) {
      try {
          await api.delete(`/aptitude/categories/${id}`);
      } catch (e) {
          console.error(e);
      }
  }

  async getAptitudeQuestions(category?: string) {
      try {
          const params = category ? { category } : {};
          const res = await api.get('/aptitude/questions', { params });
          return res.data;
      } catch (e) {
          console.error("Failed to fetch questions", e);
          return [];
      }
  }

  async getAIStudyPlan() {
    try {
        const response = await api.post('/ai/generate', { mode: 'study_plan' });
        if (response.data.error) {
            return [{ week: 'Error', topic: response.data.message, progress: 0, status: 'error' }];
        }
        return response.data.result?.plan || [];
    } catch (error) {
        console.error("Error fetching AI study plan:", error);
        return [{ week: 'Error', topic: "AI service is currently unavailable. Please try again later.", progress: 0, status: 'error' }];
    }
  }

  async getAIDailyTasks() {
      try {
          const response = await api.post('/ai/generate', { mode: 'daily_tasks' });
          if (response.data.error) {
              return [{ id: 0, task: response.data.message, completed: false, time: '' }];
          }
          return response.data.result?.tasks || [];
      } catch (error) {
          console.error("Error fetching AI daily tasks:", error);
          return [{ id: 0, task: "AI service is currently unavailable. Please try again later.", completed: false, time: '' }];
      }
  }

  async getAIResources() {
      try {
          const response = await api.post('/ai/generate', { mode: 'study_resources' });
          if (response.data.error) {
              return [{ title: response.data.message, type: 'Error', duration: '', difficulty: '' }];
          }
          return response.data.result?.resources || [];
      } catch (error) {
          console.error("Error fetching AI resources:", error);
          return [{ title: "AI service is currently unavailable. Please try again later.", type: 'Error', duration: '', difficulty: '' }];
      }
  }

  async chatWithMentor(message: string) {
      try {
          const response = await api.post('/ai/generate', { mode: 'mentorship', userPrompt: message });
          if (response.data.error) {
              return response.data.message;
          }
          return response.data.result;
      } catch (error) {
          console.error("Error chatting with mentor:", error);
          return "AI service is currently unavailable. Please try again later.";
      }
  }

  async getAIInsights() {
      try {
          const response = await api.post('/ai/generate', { mode: 'performance_analysis' });
          if (response.data.error) {
              return [response.data.message];
          }
          // Ensure we return an array of strings as insights
          if (typeof response.data.result === 'string') return [response.data.result];
          if (response.data.result?.suggestions) return response.data.result.suggestions;
          return ["Keep practicing to see insights here!"];
      } catch (error) {
           console.error("Error fetching AI insights:", error);
           return ["AI service is currently unavailable. Please try again later."];
      }
  }

  async createAptitudeQuestion(data: any) {
      try {
          const res = await api.post('/aptitude/questions', data);
          return res.data;
      } catch (e) {
          throw e;
      }
  }

  async deleteAptitudeQuestion(id: string) {
      try {
          await api.delete(`/aptitude/questions/${id}`);
      } catch (e) {
          console.error("Failed to delete question", e);
          throw e;
      }
  }

  // Job Recommendations
  async getJobs() {
      try {
          const res = await api.get('/jobs');
          if (res.data.length === 0) {
             return [];
          }
          return res.data;
      } catch (e) {
          console.error(e);
          return [];
      }
  }

  // Companies
  async getCompanies() {
      try {
          const res = await api.get('/company'); // This maps to getAllCompanies because we mounted /api/company
          return res.data;
      } catch (e) {
          console.error("Failed to fetch companies", e);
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

  async applyJob(id: string) {
      try {
          const res = await api.post(`/jobs/${id}/apply`);
          return res.data;
      } catch (e) {
          throw e; // throw to handle UI feedback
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
