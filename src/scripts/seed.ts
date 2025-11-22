import mongoose from 'mongoose';
import { Lesson } from '../models/lesson.model';
import dotenv from 'dotenv';

dotenv.config();

const sampleLessons = [
  // MATH - Level 1
  {
    title: 'Đếm số từ 1 đến 10',
    subject: 'math',
    difficulty: 1,
    description: 'Học đếm các con số từ 1 đến 10 thông qua hình ảnh vui nhộn',
    estimatedDuration: 10,
    activities: [
      {
        type: 'warm-up',
        title: 'Khởi động: Nhận diện số',
        duration: 2,
        description: 'Xem hình ảnh và đếm số lượng đồ vật'
      },
      {
        type: 'quiz',
        title: 'Trắc nghiệm: Đếm đúng',
        duration: 5,
        description: 'Chọn số đúng tương ứng với hình ảnh'
      },
      {
        type: 'game',
        title: 'Mini game: Đếm và ghép',
        duration: 3,
        description: 'Kéo thả số vào đúng vị trí'
      }
    ],
    learningGoals: ['Nhận biết số từ 1-10', 'Đếm chính xác', 'Kết nối số với số lượng'],
    isActive: true
  },
  {
    title: 'Cộng trừ cơ bản trong 10',
    subject: 'math',
    difficulty: 1,
    description: 'Học phép cộng và trừ đơn giản trong phạm vi 10',
    estimatedDuration: 12,
    activities: [
      {
        type: 'warm-up',
        title: 'Khởi động: Cộng bằng hình ảnh',
        duration: 3,
        description: 'Đếm tổng số đồ vật'
      },
      {
        type: 'exercise',
        title: 'Bài tập: Tính toán',
        duration: 6,
        description: 'Làm các phép tính đơn giản'
      },
      {
        type: 'game',
        title: 'Trò chơi số học',
        duration: 3,
        description: 'Chơi game cộng trừ vui nhộn'
      }
    ],
    learningGoals: ['Hiểu phép cộng', 'Hiểu phép trừ', 'Tính toán trong 10'],
    isActive: true
  },

  // MATH - Level 2
  {
    title: 'Đếm số từ 10 đến 20',
    subject: 'math',
    difficulty: 2,
    description: 'Mở rộng khả năng đếm đến 20',
    estimatedDuration: 12,
    activities: [
      {
        type: 'warm-up',
        title: 'Ôn tập đếm 1-10',
        duration: 2,
        description: 'Củng cố kiến thức cũ'
      },
      {
        type: 'quiz',
        title: 'Học số mới 11-20',
        duration: 6,
        description: 'Nhận biết và đọc số mới'
      },
      {
        type: 'game',
        title: 'Game đếm nâng cao',
        duration: 4,
        description: 'Thực hành đếm đến 20'
      }
    ],
    learningGoals: ['Đếm thành thạo đến 20', 'Nhận biết số 11-20', 'So sánh số lượng'],
    isActive: true
  },

  // READING - Level 1
  {
    title: 'Nhận biết chữ cái A-Z',
    subject: 'reading',
    difficulty: 1,
    description: 'Học nhận diện các chữ cái trong bảng chữ cái',
    estimatedDuration: 15,
    activities: [
      {
        type: 'warm-up',
        title: 'Hát bài ABC',
        duration: 3,
        description: 'Làm quen với bảng chữ cái qua bài hát'
      },
      {
        type: 'exercise',
        title: 'Nhận diện chữ cái',
        duration: 8,
        description: 'Tìm và chọn đúng chữ cái'
      },
      {
        type: 'game',
        title: 'Trò chơi ghép chữ',
        duration: 4,
        description: 'Ghép chữ cái với hình ảnh'
      }
    ],
    learningGoals: ['Nhận biết 26 chữ cái', 'Phát âm chuẩn', 'Viết chữ cơ bản'],
    isActive: true
  },
  {
    title: 'Đọc từ đơn giản',
    subject: 'reading',
    difficulty: 1,
    description: 'Học đọc các từ đơn giản 2-3 chữ cái',
    estimatedDuration: 15,
    activities: [
      {
        type: 'warm-up',
        title: 'Ôn chữ cái',
        duration: 2,
        description: 'Nhắc lại các chữ cái đã học'
      },
      {
        type: 'exercise',
        title: 'Ghép âm thành từ',
        duration: 8,
        description: 'Học cách ghép các âm'
      },
      {
        type: 'quiz',
        title: 'Đọc từ',
        duration: 5,
        description: 'Đọc và hiểu từ đơn giản'
      }
    ],
    learningGoals: ['Ghép âm thành từ', 'Đọc từ 2-3 chữ cái', 'Hiểu nghĩa từ đơn giản'],
    isActive: true
  },

  // MEMORY - Level 1
  {
    title: 'Trò chơi nhớ hình ảnh',
    subject: 'memory',
    difficulty: 1,
    description: 'Rèn luyện trí nhớ qua việc nhớ vị trí hình ảnh',
    estimatedDuration: 10,
    activities: [
      {
        type: 'warm-up',
        title: 'Giới thiệu game',
        duration: 2,
        description: 'Hướng dẫn cách chơi'
      },
      {
        type: 'game',
        title: 'Lật thẻ ghép đôi - Dễ',
        duration: 5,
        description: 'Tìm 2 thẻ giống nhau (6 cặp)'
      },
      {
        type: 'game',
        title: 'Lật thẻ ghép đôi - Trung bình',
        duration: 3,
        description: 'Tìm 2 thẻ giống nhau (8 cặp)'
      }
    ],
    learningGoals: ['Cải thiện trí nhớ ngắn hạn', 'Tăng khả năng tập trung', 'Nhận biết hình ảnh'],
    isActive: true
  },

  // MATH - Level 3
  {
    title: 'Phép nhân cơ bản',
    subject: 'math',
    difficulty: 3,
    description: 'Giới thiệu khái niệm phép nhân qua bài toán thực tế',
    estimatedDuration: 15,
    activities: [
      {
        type: 'warm-up',
        title: 'Cộng lặp lại',
        duration: 3,
        description: 'Hiểu phép nhân là cộng nhiều lần'
      },
      {
        type: 'exercise',
        title: 'Bảng nhân 2 và 3',
        duration: 8,
        description: 'Học bảng nhân cơ bản'
      },
      {
        type: 'game',
        title: 'Game nhân nhanh',
        duration: 4,
        description: 'Thực hành phép nhân'
      }
    ],
    learningGoals: ['Hiểu khái niệm nhân', 'Thuộc bảng nhân 2, 3', 'Áp dụng vào bài toán'],
    isActive: true
  }
];

export const seedLessons = async () => {
  try {
    // Connect to database
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/iruka';
    console.log('🔗 Connecting to:', mongoUri);
    
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');
    console.log('📦 Database:', mongoose.connection.name);

    // Clear existing lessons
    const deleteResult = await Lesson.deleteMany({});
    console.log(`🗑️  Cleared ${deleteResult.deletedCount} existing lessons`);

    // Insert sample lessons
    console.log('📝 Inserting lessons...');
    const createdLessons = await Lesson.insertMany(sampleLessons);
    console.log(`✅ Created ${createdLessons.length} sample lessons`);

    // Verify data was inserted
    const count = await Lesson.countDocuments();
    console.log(`✅ Verification: ${count} lessons in database`);

    // Display sample IDs
    if (createdLessons.length > 0) {
      console.log('\n📋 Sample lesson IDs:');
      createdLessons.slice(0, 3).forEach((lesson, idx) => {
        console.log(`   ${idx + 1}. ${lesson.title} (${lesson._id})`);
      });
    }

    // Display summary
    const summary = createdLessons.reduce((acc, lesson) => {
      acc[lesson.subject] = (acc[lesson.subject] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log('\n📊 Lessons by subject:');
    Object.entries(summary).forEach(([subject, count]) => {
      console.log(`   ${subject}: ${count} lessons`);
    });

    // Properly close connection with delay
    console.log('\n⏳ Closing connection...');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding lessons:', error);
    
    // Close connection on error
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedLessons();
}