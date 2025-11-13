# Advanced Todo App

A feature-rich todo application built with React, featuring calendar integration, reminders, categories, and a responsive design.

## Features

### Core Features
- ✅ Create, edit, and delete tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Responsive design with dark/light theme
- ✅ Local storage persistence

### Advanced Features
- 📅 **Calendar View**: Visual calendar with task indicators
- 🔔 **Reminders**: Set date/time reminders with browser notifications
- 🏷️ **Categories**: Organize tasks by Work, Personal, Shopping, Health, Learning
- ⭐ **Priority Levels**: Low, Medium, High priority tasks
- 🔍 **Search & Filter**: Search by text and filter by category, priority, status
- 📊 **Progress Tracking**: Visual stats and category progress
- 🏷️ **Tags**: Add custom tags to tasks
- 📈 **Dashboard**: Overview with stats and upcoming tasks
- 🔄 **Recurring Tasks**: Daily, weekly, monthly, yearly recurring tasks
- 📎 **Attachments**: Upload and attach files to tasks (images, PDFs, documents)
- 🎯 **Habit Tracking**: Create and track daily habits with streak counters
- 📊 **Advanced Analytics**: Detailed productivity insights and performance metrics

### UI/UX Features
- 🌙 Dark/Light theme toggle
- 📱 Fully responsive design
- 🎨 Modern, clean interface
- ⚡ Smooth animations and transitions
- 📋 Multiple view modes: List, Calendar, Habits, Analytics
- 🎨 Color-coded habits and categories
- 📊 Interactive charts and progress visualizations

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone or download the project files
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Usage

### Creating Tasks
1. Click the "Add Task" button
2. Fill in the task details:
   - **Title**: Required task name
   - **Description**: Optional detailed description
   - **Category**: Choose from predefined categories
   - **Priority**: Set Low, Medium, or High priority
   - **Due Date**: Set when the task is due
   - **Reminder**: Set a specific date/time for notifications
   - **Tags**: Add custom tags for better organization

### Managing Tasks
- **Complete**: Click the circle icon to mark as complete
- **Edit**: Click the edit icon to modify task details
- **Delete**: Click the trash icon to remove the task

### Views
- **List View**: Traditional task list with grouping by status
- **Calendar View**: Visual calendar showing tasks by date

### Filtering
Use the filter bar to:
- Search tasks by title or description
- Filter by category
- Filter by priority level
- Filter by completion status

### Notifications
- Grant notification permission when prompted
- Set reminders on tasks to receive browser notifications
- Notifications appear when the reminder time is reached

## Technology Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **React Calendar**: Calendar component
- **date-fns**: Date manipulation library
- **Lucide React**: Beautiful icons
- **Local Storage**: Data persistence

## Project Structure

```
src/
├── components/
│   ├── TodoList.jsx       # Main task list component
│   ├── CalendarView.jsx   # Calendar view with tasks
│   ├── TodoModal.jsx      # Add/edit task modal
│   ├── UpcomingTasks.jsx  # Sidebar upcoming tasks
│   └── CategoryStats.jsx  # Category progress stats
├── App.jsx               # Main application component
├── main.jsx             # React entry point
└── index.css            # Global styles and Tailwind
```

## Features in Detail

### Categories
- **Work**: Professional tasks and projects
- **Personal**: Personal life and activities
- **Shopping**: Shopping lists and purchases
- **Health**: Health and fitness related tasks
- **Learning**: Educational and skill development

### Priority System
- **High**: Urgent and important tasks (red indicator)
- **Medium**: Standard priority tasks (yellow indicator)
- **Low**: Nice-to-have tasks (green indicator)

### Data Persistence
All data is automatically saved to browser's local storage, so your tasks persist between sessions.

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is open source and available under the MIT License.