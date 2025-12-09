import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CodingQuestion from './src/models/CodingQuestion.js';
import Job from './src/models/Job.js';
import StudyMaterial from './src/models/StudyMaterial.js';
import AptitudeQuestion from './src/models/AptitudeQuestion.js';
import MockTest from './src/models/MockTest.js';
import User from './src/models/User.js';

dotenv.config();

const seedData = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-placement-system');
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // ================= USERS =================
    await User.deleteMany({});
    const users = [
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'adminpassword',
        role: 'admin'
      },
      {
        name: 'Student User',
        email: 'student@example.com',
        password: 'studentpassword',
        role: 'student'
      }
    ];
    await User.create(users);
    console.log('✅ Users seeded (Admin: admin@example.com / adminpassword)');

    // ================= JOBS =================
    await Job.deleteMany({});
    const jobs = [
      {
        role: 'Full Stack Developer',
        company: 'Google',
        location: 'Bangalore',
        type: 'Full Time',
        skills: ['React', 'Node.js', 'MongoDB', 'System Design'],
        salary: '18-24 LPA',
        matchScore: 98,
        logo: 'G',
        color: 'bg-green-500',
        description: 'Join our Cloud team to build scalable applications.'
      },
      {
        role: 'Software Engineer',
        company: 'Microsoft',
        location: 'Hyderabad',
        type: 'Full Time',
        skills: ['C#', '.NET', 'Azure', 'React'],
        salary: '16-22 LPA',
        matchScore: 90,
        logo: 'M',
        color: 'bg-blue-600',
        description: 'Work on Azure cloud services and enterprise solutions.'
      },
      {
        role: 'AI Research Intern',
        company: 'OpenAI',
        location: 'Remote',
        type: 'Internship',
        skills: ['Python', 'PyTorch', 'Transformers', 'NLP'],
        salary: '$5000/month',
        matchScore: 95,
        logo: 'OA',
        color: 'bg-black',
        description: 'Research and develop next-gen AI models.'
      },
      {
        role: 'Frontend Developer',
        company: 'Airbnb',
        location: 'Gurgaon (Remote)',
        type: 'Contract',
        skills: ['React', 'GraphQL', 'Performance'],
        salary: '25k-40k/month',
        matchScore: 85,
        logo: 'A',
        color: 'bg-red-500',
        description: 'Craft beautiful user interfaces for millions of users.'
      }
    ];
    await Job.insertMany(jobs);
    console.log('✅ Jobs seeded');

    // ================= CODING QUESTIONS =================
    await CodingQuestion.deleteMany({});
    const codingQuestions = [
      {
        title: 'Two Sum',
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
        difficulty: 'Easy',
        topic: 'Arrays',
        inputFormat: 'First line: Array elements. Second line: Target.',
        outputFormat: 'Space separated indices',
        constraints: 'N <= 10^4',
        sampleInput: '2,7,11,15\n9',
        sampleOutput: '0 1',
        hiddenTestCases: [{ input: '3,2,4\n6', output: '1 2' }, { input: '3,3\n6', output: '0 1' }]
      },
      {
        title: 'Reverse Linked List',
        description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
        difficulty: 'Medium',
        topic: 'LinkedList',
        inputFormat: 'List elements',
        outputFormat: 'Reversed list',
        constraints: 'N <= 5000',
        sampleInput: '1->2->3->4->5',
        sampleOutput: '5->4->3->2->1',
        hiddenTestCases: []
      },
      {
        title: 'Longest Substring Without Repeating Characters',
        description: 'Given a string s, find the length of the longest substring without repeating characters.',
        difficulty: 'Medium',
        topic: 'Strings',
        inputFormat: 'A string s',
        outputFormat: 'An integer',
        constraints: '0 <= s.length <= 5 * 10^4',
        sampleInput: 'abcabcbb',
        sampleOutput: '3',
        hiddenTestCases: [{ input: 'bbbbb', output: '1' }, { input: 'pwwkew', output: '3' }]
      },
      {
        title: 'Merge K Sorted Lists',
        description: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.',
        difficulty: 'Hard',
        topic: 'LinkedList',
        inputFormat: 'Array of lists',
        outputFormat: 'Merged list',
        constraints: 'k <= 10^4',
        sampleInput: '[[1,4,5],[1,3,4],[2,6]]',
        sampleOutput: '[1,1,2,3,4,4,5,6]',
        hiddenTestCases: []
      }
    ];
    const createdCodingDocs = await CodingQuestion.insertMany(codingQuestions);
    console.log('✅ Coding Questions seeded');

    // ================= APTITUDE QUESTIONS =================
    await AptitudeQuestion.deleteMany({});
    const aptQuestions = [
        // Quantitative
        { questionText: 'If 30% of a number is 12.6, find the number.', options: ['42', '45', '40', '38'], correctOptionIndex: 0, category: 'Quantitative', difficulty: 'Easy', topic: 'Percentage' },
        { questionText: 'The average of first 50 natural numbers is?', options: ['25.30', '25.5', '25.00', '12.25'], correctOptionIndex: 1, category: 'Quantitative', difficulty: 'Easy', topic: 'Average' },
        { questionText: 'A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?', options: ['120 m', '180 m', '324 m', '150 m'], correctOptionIndex: 3, category: 'Quantitative', difficulty: 'Medium', topic: 'Time & Distance' },
        
        // Logical
        { questionText: 'Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?', options: ['(1/3)', '(1/8)', '(2/8)', '(1/16)'], correctOptionIndex: 1, category: 'Logical', difficulty: 'Easy', topic: 'Series' },
        { questionText: 'SCD, TEF, UGH, ____, WKL', options: ['CMN', 'UJI', 'VIJ', 'IJT'], correctOptionIndex: 2, category: 'Logical', difficulty: 'Medium', topic: 'Series' },

        // Verbal
        { questionText: 'Which word does NOT belong with the others?', options: ['Parsley', 'Basil', 'Dill', 'Mayonnaise'], correctOptionIndex: 3, category: 'Verbal', difficulty: 'Easy', topic: 'Classification' },
        { questionText: 'Select the synonym of: BRIEF', options: ['Legal', 'Short', 'Little', 'Small'], correctOptionIndex: 1, category: 'Verbal', difficulty: 'Easy', topic: 'Synonyms' }
    ];
    const createdAptDocs = await AptitudeQuestion.insertMany(aptQuestions);
    console.log('✅ Aptitude Questions seeded');

    // ================= STUDY MATERIALS =================
    await StudyMaterial.deleteMany({});
    const materials = [
        { title: 'Data Structures Ultimate Guide', type: 'PDF', url: 'https://example.com/dsa.pdf', tags: ['DSA', 'Guide'] },
        { title: 'React Interview Questions 2025', type: 'PDF', url: 'https://example.com/react.pdf', tags: ['Frontend', 'React'] },
        { title: 'System Design Primer', type: 'PDF', url: 'https://example.com/sys-design.pdf', tags: ['System Design'] },
        { title: 'Aptitude Formula Sheet', type: 'PDF', url: 'https://example.com/aptitude.pdf', tags: ['Aptitude'] },
        { title: 'Java Cheatsheet', type: 'PDF', url: 'https://example.com/java.pdf', tags: ['Java'] }
    ];
    await StudyMaterial.insertMany(materials);
    console.log('✅ Study Materials seeded');

    // ================= MOCK TESTS =================
    await MockTest.deleteMany({});
    
    // Create a Full Mock Test linking to the seeded questions
    const mockTest = {
        title: 'Full Stack Placement Mock Test 1',
        type: 'Full',
        duration: 60,
        sections: [
            {
                sectionType: 'Coding',
                codingQuestions: createdCodingDocs.slice(0, 2).map(d => d._id) // Two Sum & Reverse Linked List
            },
            {
                sectionType: 'Aptitude',
                aptitudeQuestions: createdAptDocs.filter(d => d.category === 'Quantitative').map(d => d._id)
            },
            {
                sectionType: 'Logical',
                aptitudeQuestions: createdAptDocs.filter(d => d.category === 'Logical').map(d => d._id)
            },
            {
                sectionType: 'Verbal',
                aptitudeQuestions: createdAptDocs.filter(d => d.category === 'Verbal').map(d => d._id)
            }
        ]
    };
    await MockTest.create(mockTest);
    console.log('✅ Mock Tests seeded');

    console.log('\n🌱 Database Seeding Completed!');
    process.exit();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
